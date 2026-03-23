import pymysql
import redis

# 测试 MySQL 连接
print('=== MySQL 连接测试 ===')
try:
    conn = pymysql.connect(
        host='localhost',
        port=3306,
        user='root',
        password='Xuanni051100',
        database='suger_AMY',
        charset='utf8mb4'
    )
    cursor = conn.cursor()
    
    # 查询数据库版本
    cursor.execute('SELECT VERSION()')
    version = cursor.fetchone()
    print(f'MySQL 版本：{version[0]}')
    
    # 查询数据库中的表
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    print(f'数据库表列表:')
    for table in tables:
        print(f'   - {table[0]}')
    
    # 查询 users 表数据
    cursor.execute('SELECT id, phone, nickname FROM users LIMIT 5')
    users = cursor.fetchall()
    print(f'\nusers 表数据:')
    for user in users:
        print(f'   ID: {user[0]}, 手机号：{user[1]}, 昵称：{user[2]}')
    
    cursor.close()
    conn.close()
    print('\n✅ MySQL 连接成功！')
    
except Exception as e:
    print(f'❌ MySQL 连接失败：{str(e)}')

print('\n=== Redis 连接测试 ===')
try:
    r = redis.from_url('redis://localhost:6379/0', decode_responses=True)
    r.ping()
    
    print('Redis 连接成功')
    
    # 获取 Redis 信息
    info = r.info('server')
    print(f'Redis 版本：{info.get("redis_version")}')
    
    # 查看所有 key
    keys = r.keys('*')
    print(f'\nRedis 中的 Keys:')
    for key in keys[:10]:
        print(f'   - {key}')
    
    print('\n✅ Redis 连接成功！')
    
except Exception as e:
    print(f'❌ Redis 连接失败：{str(e)}')
