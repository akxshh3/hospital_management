import os
import django
import sys

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from clinic.models import Doctor

doctors_data = [
    {"name": "Ravi Kumar", "specialization": "Kidney Surgeon", "email": "ravi@clinic.com", "phone": "9876543210"},
    {"name": "Priya Sharma", "specialization": "Emergency Dept", "email": "priya@clinic.com", "phone": "9876543211"},
    {"name": "Amit Patel", "specialization": "Dental", "email": "amit@clinic.com", "phone": "9876543212"},
    {"name": "Neha Gupta", "specialization": "Physiotherapy", "email": "neha@clinic.com", "phone": "9876543213"},
    {"name": "Vikram Singh", "specialization": "Psychiatrist", "email": "vikram@clinic.com", "phone": "9876543214"},
    {"name": "Anjali Desai", "specialization": "Cardiologist", "email": "anjali@clinic.com", "phone": "9876543215"},
    {"name": "Suresh Reddy", "specialization": "General Physician", "email": "suresh@clinic.com", "phone": "9876543216"},
]

for d in doctors_data:
    Doctor.objects.get_or_create(email=d['email'], defaults=d)

print("Database seeded with doctors.")
