from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import Doctor, Appointment
from .serializers import UserSerializer, DoctorSerializer, AppointmentSerializer

@api_view(['POST'])
def register_user(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User created successfully"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    
    if user is not None:
        # Returning user details so React knows who is logged in
        return Response({"message": "Login successful", "user_id": user.id, "username": user.username})
    else:
        return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

class DoctorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer

class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        # Allow the frontend to filter appointments by user
        user_id = self.request.query_params.get('user_id')
        if user_id:
            return Appointment.objects.filter(patient_id=user_id)
        return Appointment.objects.all()

    def perform_create(self, serializer):
        user_id = self.request.data.get('patient')
        doctor_id = self.request.data.get('doctor')
        appointment_date = self.request.data.get('appointment_date')
        
        # Calculate queue number based on how many appointments already exist for that doctor on that date
        existing_count = Appointment.objects.filter(
            doctor_id=doctor_id, 
            appointment_date=appointment_date
        ).count()
        queue_number = existing_count + 1
        
        serializer.save(patient_id=user_id, queue_number=queue_number)