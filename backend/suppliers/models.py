from django.db import models
from datetime import date, timedelta

class Supplier(models.Model):
    supplier_name = models.CharField(max_length=150)
    company_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.supplier_name

class Document(models.Model):
    supplier=models.ForeignKey(Supplier, on_delete=models.CASCADE)
    document_name=models.CharField(max_length=200)
    document_file=models.FileField(upload_to='documents/')
    issued_date=models.DateField()
    expiry_date=models.DateField()
    status=models.CharField(max_length=50, default='Pending')

    def get_expiry_status(self):

        today = date.today()

        if self.expiry_date < today:
            return "Expired"

        elif self.expiry_date <= today + timedelta(days=30):
            return "Expiring Soon"

        else:
            return "Valid"

    def __str__(self):
        return self.document_name