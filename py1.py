import config, sqlite3

DB = config.DB_PATH

con = sqlite3.connect(DB)
cursor = con.cursor()

cursor.execute("DROP TABLE source_pdfs")
con.commit()
con.close()