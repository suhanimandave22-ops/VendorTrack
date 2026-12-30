from rest_framework import serializers
from .models import Supplier, Document

class SupplierSerializer(serializers.ModelSerializer):

    class Meta:
        model =Supplier
        fields='__all__'

class DocumentSerializer(serializers.ModelSerializer):
    
    expiry_status = serializers.SerializerMethodField()
    
    class Meta:
        model=Document
        fields='__all__'

    def get_expiry_status(self, obj):
        return obj.get_expiry_status()