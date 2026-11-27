try:
    import mysql.connector as mysql_client
    from mysql.connector import Error
except ModuleNotFoundError:
    try:
        import pymysql as mysql_client
        from pymysql import Error
    except ModuleNotFoundError:
        mysql_client = None

        class Error(Exception):
            pass


def get_db_connection():
    if mysql_client is None:
        print("Database driver not installed; skipping database connection.")
        return None

    try:
        if hasattr(mysql_client, "connect"):
            connection = mysql_client.connect(
                host="localhost",
                user="root",
                password="12345",
                database="duplicate_merge_db"
            )

            if hasattr(connection, "is_connected"):
                if connection.is_connected():
                    return connection
            return connection

        return None

    except Error as e:
        print(f"MySQL connection error: {e}")

    return None