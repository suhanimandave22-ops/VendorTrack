
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from .models import Supplier, Document
from .serializers import SupplierSerializer, DocumentSerializer
from django.db.models import Count
from django.utils import timezone


# Supplier CRUD API
class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    filter_backends = [filters.SearchFilter]
    search_fields = ['supplier_name', 'company_name', 'email', 'phone', 'address']


# Document CRUD and Verification API
class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    @action(detail=True, methods=['patch'])
    def approve(self, request, pk=None):
        document = self.get_object()
        document.status = 'Approved'
        document.save()

        return Response({
            "message": "Document approved successfully.",
            "status": document.status
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['patch'])
    def reject(self, request, pk=None):
        document = self.get_object()
        document.status = 'Rejected'
        document.save()

        return Response({
            "message": "Document rejected successfully.",
            "status": document.status
        }, status=status.HTTP_200_OK)


# Admin Login API
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None and user.is_staff and user.is_active:
            token, created = Token.objects.get_or_create(user=user)

            return Response({
                "message": "Login successful.",
                "token": token.key,
                "username": user.username
            }, status=status.HTTP_200_OK)

        return Response({
            "message": "Invalid username or password."
        }, status=status.HTTP_400_BAD_REQUEST)


# Admin Logout API
class LogoutView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    def post(self, request):
        request.user.auth_token.delete()

        return Response({
            "message": "Logout successful."
        }, status=status.HTTP_200_OK)

# dashboard API
# Admin Dashboard API
class DashboardView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    def get(self, request):

        total_suppliers = Supplier.objects.count()
        total_documents = Document.objects.count()

        approved_documents = Document.objects.filter(
            status='Approved'
        ).count()

        pending_documents = Document.objects.filter(
            status='Pending'
        ).count()

        expired_documents = Document.objects.filter(
            expiry_date__lt=timezone.localdate()
        ).count()

        return Response({
            "total_suppliers": total_suppliers,
            "total_documents": total_documents,
            "approved_documents": approved_documents,
            "pending_documents": pending_documents,
            "expired_documents": expired_documents
        }, status=status.HTTP_200_OK)

# Admin Reports API
class ReportsView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    def get(self, request):

        suppliers = Supplier.objects.all()
        documents = Document.objects.all()

        supplier_data = SupplierSerializer(
            suppliers, many=True
        ).data

        document_data = DocumentSerializer(
            documents, many=True
        ).data

        expired_documents = documents.filter(
            expiry_date__lt=timezone.localdate()
        )

        expired_data = DocumentSerializer(
            expired_documents, many=True
        ).data

        return Response({
            "supplier_reports": supplier_data,
            "verification_reports": {
                "approved": documents.filter(status='Approved').count(),
                "pending": documents.filter(status='Pending').count(),
                "rejected": documents.filter(status='Rejected').count()
            },
            "expired_documents": expired_data
        }, status=status.HTTP_200_OK)