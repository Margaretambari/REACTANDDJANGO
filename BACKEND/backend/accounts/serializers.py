from .models import CustomUser, profile
from rest_framework import serializers
from django.contrib.auth import authenticate

class CustomUserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'role')

    def get_role(self, obj):
        return obj.profile.role if hasattr(obj, 'profile') else None

class UserRegistrationSerializer(serializers.ModelSerializer):
    password1 = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=profile.ROLE_CHOICES, default='CASHIER')

    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'password1', 'password2', 'role')

        extra_kwargs = {
            'password1': {'write_only': True},
            'password2': {'write_only': True}
        }

    def validate(self, attrs):
        if attrs['password1'] != attrs['password2']:
            raise serializers.ValidationError({"Password fields didn't match."})
        password = attrs.get("password1","")
        if len(password) < 8:
            raise serializers.ValidationError({"Password must be at least 8 characters long."})
        return attrs
    
    def create(self, validated_data):
        role = validated_data.pop('role', 'CASHIER')
        password = validated_data.pop('password1')
        validated_data.pop('password2')
        user = CustomUser.objects.create_user(password=password, **validated_data)
        # Ensure we don't create a duplicate profile if a post_save signal already created one.
        profile.objects.update_or_create(user=user, defaults={'role': role})
        return user
    
class UserLoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data.get('email'), password=data.get('password'))
        if user and user.is_active:
            return user
        
        raise serializers.ValidationError("Invalid credentials")

            