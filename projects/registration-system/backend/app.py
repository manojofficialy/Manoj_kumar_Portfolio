from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import bcrypt
import re
from datetime import datetime

app = Flask(__name__)
CORS(app)

# MongoDB Connection
try:
    client = MongoClient('mongodb://localhost:27017/')
    db = client['registration_db']
    users_collection = db['users']
    
    # Create indexes
    users_collection.create_index('email', unique=True)
    users_collection.create_index('username', unique=True)
    
    print("✅ Connected to MongoDB successfully!")
    db_connected = True
except Exception as e:
    print(f"❌ Failed to connect to MongoDB: {e}")
    db_connected = False

# Validation functions
def validate_username(username):
    if not username or len(username) < 3:
        return False, "Username must be at least 3 characters"
    if len(username) > 20:
        return False, "Username cannot exceed 20 characters"
    if not re.match(r'^[a-zA-Z0-9_]+$', username):
        return False, "Username can only contain letters, numbers, and underscores"
    return True, "Valid username"

def validate_email(email):
    if not email:
        return False, "Email is required"
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_regex, email):
        return False, "Invalid email format"
    return True, "Valid email"

def validate_password(password):
    if not password:
        return False, "Password is required"
    if len(password) < 6:
        return False, "Password must be at least 6 characters"
    return True, "Valid password"

@app.route('/api/register', methods=['POST'])
def register_user():
    if not db_connected:
        return jsonify({'message': 'Database connection failed'}), 500
    
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'message': 'No data provided'}), 400
        
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        
        # Validate
        is_valid, message = validate_username(username)
        if not is_valid:
            return jsonify({'message': message}), 400
        
        is_valid, message = validate_email(email)
        if not is_valid:
            return jsonify({'message': message}), 400
        
        is_valid, message = validate_password(password)
        if not is_valid:
            return jsonify({'message': message}), 400
        
        # Check existing user
        existing_user = users_collection.find_one({'$or': [{'email': email}, {'username': username}]})
        if existing_user:
            if existing_user.get('email') == email:
                return jsonify({'message': 'Email already registered'}), 400
            if existing_user.get('username') == username:
                return jsonify({'message': 'Username already taken'}), 400
        
        # Hash password
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Create user
        user = {
            'username': username,
            'email': email,
            'password': hashed_password,
            'created_at': datetime.now()
        }
        
        result = users_collection.insert_one(user)
        
        return jsonify({
            'message': 'Registration successful!',
            'user_id': str(result.inserted_id),
            'username': username,
            'email': email
        }), 201
            
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500

@app.route('/api/users', methods=['GET'])
def get_all_users():
    if not db_connected:
        return jsonify({'message': 'Database connection failed'}), 500
    
    try:
        users = list(users_collection.find({}, {'password': 0}))
        for user in users:
            user['_id'] = str(user['_id'])
        return jsonify(users), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)