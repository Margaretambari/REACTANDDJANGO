from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.signals import post_save
from django.dispatch import receiver

class profile(models.Model):
    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('MANAGER', 'Manager'),
        ('CASHIER', 'Cashier'),
    ]
    user = models.OneToOneField('accounts.CustomUser', on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='CASHIER')

    def __str__(self) -> str:
        return f"{self.user.email} ({self.role})"
    
@receiver(post_save, sender='accounts.CustomUser')
def create_custom_user_profile(sender, instance, created, **kwargs):
    if created:
        profile.objects.create(user=instance)

class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self) -> str:
        return self.email
    

