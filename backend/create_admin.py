import sqlite3,getpass,os
from app import create_app,hashpw
db=create_app().config['DB']; u=input('Username: '); p=getpass.getpass('Password (10+ chars): ')
assert u and len(p)>=10,'Password too short'
with sqlite3.connect(db) as c: c.execute('insert or replace into admin(user,pw) values(?,?)',(u,hashpw(p)))
print('Admin saved')
