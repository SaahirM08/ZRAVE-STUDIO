import io,sqlite3,tempfile,unittest
from openpyxl import load_workbook
from app import create_app,hashpw
class T(unittest.TestCase):
    def test_flow(self):
        app=create_app(tempfile.mkdtemp()); c=app.test_client()
        with sqlite3.connect(app.config['DB']) as d: d.execute('insert into admin(user,pw) values(?,?)',('a',hashpw('test-password')))
        token=lambda:{'X-CSRF':c.get('/api/site').json['csrf']}
        def post(u,**d): return c.post(u,data=d,headers=token())
        self.assertEqual(c.get('/api/admin/enquiries').status_code,401)
        self.assertEqual(c.post('/api/orders').status_code,403)
        self.assertEqual(post('/api/enquiries',name='=1+1',phone='9',message='hi').status_code,201)
        self.assertEqual(post('/api/login',user='a',password='test-password').status_code,200)
        self.assertEqual(post('/api/admin/category',name='Lamps').status_code,200)
        self.assertEqual(post('/api/admin/product',name='Sample',category_id='1',availability='Made to Order').status_code,200)
        self.assertEqual(c.put('/api/admin/product/1',data=dict(name='Edited',category_id='1',availability='In Stock'),headers=token()).status_code,200)
        self.assertEqual(c.get('/api/site').json['products'][0]['name'],'Edited')
        self.assertEqual(c.delete('/api/admin/category/1',headers=token()).status_code,409)
        self.assertEqual(post('/api/admin/product',name='x',category_id='1',availability='In Stock',price='-1').status_code,400)
        post('/api/admin/purchasing',on='1'); self.assertEqual(c.post('/api/orders').status_code,409)
        ws=load_workbook(io.BytesIO(c.get('/api/admin/export').data)).active
        self.assertEqual((ws['B2'].value,ws['B2'].data_type),('=1+1','s'))
