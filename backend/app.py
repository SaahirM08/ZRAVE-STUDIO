import os, io, time, secrets, sqlite3, smtplib, threading
from email.message import EmailMessage
from functools import wraps
from flask import Flask, request, jsonify, session, send_file, send_from_directory, g, abort
from werkzeug.security import generate_password_hash as hashpw, check_password_hash
from PIL import Image
from openpyxl import Workbook

ROOT=os.path.dirname(os.path.abspath(__file__))
SCHEMA='''create table if not exists admin(id integer primary key,user text unique,pw text);
create table if not exists category(id integer primary key,name text unique not null);
create table if not exists product(id integer primary key,name text not null,category_id integer not null references category(id),description text,price real check(price>=0),availability text,image text);
create table if not exists enquiry(id integer primary key,ref text unique,name text,phone text,email text,product text,message text,image text,status text default 'New',created text default current_timestamp);
create table if not exists setting(key text primary key,value text);'''
STATUSES=['New','Contacted','In Discussion','Quotation Sent','Converted','Closed']
AVAIL=['In Stock','Limited Stock','Out of Stock','Made to Order','Coming Soon']

def create_app(data=None):
    app=Flask(__name__)
    data=data or os.path.join(ROOT,'data'); up=os.path.join(data,'uploads'); os.makedirs(up,exist_ok=True)
    app.config.update(SECRET_KEY=os.getenv('SECRET_KEY') or secrets.token_hex(32),MAX_CONTENT_LENGTH=5<<20,
        SESSION_COOKIE_SAMESITE='Strict',SESSION_COOKIE_SECURE=os.getenv('PRODUCTION')=='1',PERMANENT_SESSION_LIFETIME=3600,DB=os.path.join(data,'zrave.db'))
    hits={}
    with sqlite3.connect(app.config['DB']) as c: c.executescript(SCHEMA)
    def db():
        if 'db' not in g:
            g.db=sqlite3.connect(app.config['DB']); g.db.row_factory=sqlite3.Row; g.db.execute('pragma foreign_keys=on')
        return g.db
    @app.teardown_appcontext
    def close(_):
        if 'db' in g: g.db.close()
    def rows(q,*a): return [dict(r) for r in db().execute(q,a)]
    def run(q,*a):
        with db(): return db().execute(q,a).lastrowid
    def limit(key,n):
        k=(key,request.remote_addr); now=time.time(); hits[k]=[t for t in hits.get(k,[]) if now-t<900]
        if len(hits[k])>=n: abort(429,'Too many attempts. Try again in 15 minutes.')
        hits[k].append(now)
    def csrf():
        if not session.get('csrf') or request.headers.get('X-CSRF')!=session['csrf']: abort(403,'Session expired. Reload the page.')
    def admin(f):
        @wraps(f)
        def w(*a,**k):
            if not session.get('admin'): abort(401,'Sign in first.')
            if request.method!='GET': csrf()
            return f(*a,**k)
        return w
    def save_image(f):
        if not f or not f.filename: return None
        try:
            im=Image.open(f.stream); assert im.format in ('JPEG','PNG','WEBP'); im.thumbnail((1600,1600))
            name=secrets.token_hex(12)+'.webp'; im.convert('RGB').save(os.path.join(up,name),'WEBP',quality=82); return name
        except Exception: abort(400,'Upload a JPG, PNG or WebP image.')
    def field(k,n=200,need=True):
        v=str(request.form.get(k,'')).strip()
        if need and not v or len(v)>n: abort(400,f'Check the {k} field.')
        return v
    def notify(subject,body):
        host=os.getenv('SMTP_HOST')
        if not host: return
        try:
            m=EmailMessage(); m['Subject']=subject; m['From']=os.environ['SMTP_USER']; m['To']=os.getenv('NOTIFY_TO','zravestudio@gmail.com'); m.set_content(body)
            with smtplib.SMTP(host,int(os.getenv('SMTP_PORT','587')),timeout=10) as s:
                s.starttls(); s.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD']); s.send_message(m)
        except Exception: app.logger.warning('Email failed; enquiry is saved')
    def paused(): return not rows("select 1 from setting where key='purchasing' and value='1'")
    @app.errorhandler(400)
    @app.errorhandler(401)
    @app.errorhandler(403)
    @app.errorhandler(409)
    @app.errorhandler(413)
    @app.errorhandler(429)
    def err(e): return jsonify(error=e.description),e.code
    @app.after_request
    def headers(r):
        r.headers.update({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin',
          'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'"}); return r
    @app.get('/uploads/<name>')
    def uploads(name):
        # enquiry reference images are private
        if name.startswith('ref-') and not session.get('admin'): abort(401)
        return send_from_directory(up,name)
    @app.get('/api/site')
    def site():
        session.setdefault('csrf',secrets.token_hex(16))
        return jsonify(csrf=session['csrf'],admin=bool(session.get('admin')),purchasing=not paused(),availability=AVAIL,statuses=STATUSES,
          categories=rows('select * from category order by id'),
          products=rows('select p.*,c.name category from product p join category c on c.id=category_id order by p.id desc'))
    @app.post('/api/enquiries')
    def enquire():
        csrf(); limit('enq',10)
        name,phone,msg=field('name'),field('phone',20),field('message',2000)
        img=save_image(request.files.get('image'))
        if img: os.rename(os.path.join(up,img),os.path.join(up,'ref-'+img)); img='ref-'+img
        ref='ZR-'+secrets.token_hex(4).upper()
        run('insert into enquiry(ref,name,phone,email,product,message,image) values(?,?,?,?,?,?,?)',ref,name,phone,field('email',need=False),field('product',need=False),msg,img)
        threading.Thread(target=notify,args=(f'New enquiry {ref}',f'{name} {phone}\n{msg}')).start()
        return jsonify(ref=ref),201
    @app.post('/api/orders')
    def order():
        if paused(): abort(403,'Purchasing is paused.')
        abort(409,'Checkout is not configured yet.')
    @app.post('/api/login')
    def login():
        csrf(); limit('login',5)
        u=rows('select * from admin where user=?',field('user'))
        if not u or not check_password_hash(u[0]['pw'],field('password')): abort(401,'Wrong username or password.')
        session.clear(); session.permanent=True; session.update(admin=True,csrf=secrets.token_hex(16)); return jsonify(ok=True)
    @app.post('/api/logout')
    @admin
    def logout(): session.clear(); return jsonify(ok=True)
    @app.post('/api/admin/category')
    @admin
    def category():
        try: run('insert into category(name) values(?)',field('name',60))
        except sqlite3.IntegrityError: abort(409,'That category exists.')
        return jsonify(ok=True)
    @app.post('/api/admin/product')
    @admin
    def product():
        try: price=float(request.form['price']) if request.form.get('price') else None
        except ValueError: abort(400,'Price must be a number.')
        if price is not None and not 0<=price<1e8: abort(400,'Price is out of range.')
        a=field('availability');
        if a not in AVAIL: abort(400,'Unknown availability.')
        try: run('insert into product(name,category_id,description,price,availability,image) values(?,?,?,?,?,?)',field('name'),field('category_id'),field('description',2000,False),price,a,save_image(request.files.get('image')))
        except sqlite3.IntegrityError: abort(400,'Choose a valid category.')
        return jsonify(ok=True)
    @app.put('/api/admin/product/<int:i>')
    @admin
    def edit(i):
        try: price=float(request.form['price']) if request.form.get('price') else None
        except ValueError: abort(400,'Price must be a number.')
        if price is not None and not 0<=price<1e8: abort(400,'Price is out of range.')
        if field('availability') not in AVAIL: abort(400,'Unknown availability.')
        try: run('update product set name=?,category_id=?,description=?,price=?,availability=?,image=coalesce(?,image) where id=?',field('name'),field('category_id'),field('description',2000,False),price,field('availability'),save_image(request.files.get('image')),i)
        except sqlite3.IntegrityError: abort(400,'Choose a valid category.')
        return jsonify(ok=True)
    @app.delete('/api/admin/<kind>/<int:i>')
    @admin
    def delete(kind,i):
        if kind not in ('product','category'): abort(400,'Unknown item.')
        try: run(f'delete from {kind} where id=?',i)
        except sqlite3.IntegrityError: abort(409,'Delete or move its products first.')
        return jsonify(ok=True)
    @app.post('/api/admin/purchasing')
    @admin
    def purchasing():
        run("insert or replace into setting values('purchasing',?)",'1' if request.form.get('on')=='1' else '0'); return jsonify(ok=True)
    @app.get('/api/admin/enquiries')
    @admin
    def enquiries(): return jsonify(rows('select * from enquiry order by id desc'))
    @app.post('/api/admin/enquiry/<int:i>')
    @admin
    def status(i):
        s=field('status')
        if s not in STATUSES: abort(400,'Unknown status.')
        run('update enquiry set status=? where id=?',s,i); return jsonify(ok=True)
    @app.get('/api/admin/export')
    @admin
    def export():
        wb=Workbook(); ws=wb.active
        ws.append(['Enquiry ID','Customer Name','WhatsApp Number','Email','Product','Requirements','Date','Status'])
        for r in rows('select ref,name,phone,email,product,message,created,status from enquiry'):
            ws.append(list(r.values()))
            for c in ws[ws.max_row]: c.data_type='s'  # never evaluate as formula
        for col in 'ABCDEFGH': ws.column_dimensions[col].width=22
        b=io.BytesIO(); wb.save(b); b.seek(0)
        return send_file(b,as_attachment=True,download_name=f'enquiries-{int(time.time())}.xlsx')
    return app

if __name__=='__main__': create_app().run(port=5000)
