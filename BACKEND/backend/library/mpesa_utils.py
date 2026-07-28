import base64
import requests
from datetime import datetime
from django.conf import settings


class MpesaError(Exception):
    pass


def get_access_token():
    """Fetch OAuth token from Daraja."""
    url = (
        "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
        if settings.MPESA_ENV == 'sandbox'
        else "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
    )
    try:
        response = requests.get(
            url,
            auth=(settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET),
            timeout=10,
        )
        response.raise_for_status()
        return response.json()['access_token']
    except requests.RequestException as e:
        raise MpesaError(f"Failed to get M-Pesa access token: {e}")


def initiate_stk_push(phone, amount, account_reference, transaction_desc):
    """
    Sends a real STK push request to Daraja.
    phone must be normalized to 2547XXXXXXXX format.
    Returns the parsed JSON response from Safaricom.
    """
    access_token = get_access_token()

    base_url = (
        "https://sandbox.safaricom.co.ke"
        if settings.MPESA_ENV == 'sandbox'
        else "https://api.safaricom.co.ke"
    )
    url = f"{base_url}/mpesa/stkpush/v1/processrequest"

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    password_str = f"{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}"
    password = base64.b64encode(password_str.encode()).decode()

    payload = {
        "BusinessShortCode": settings.MPESA_SHORTCODE,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),  # Daraja sandbox rejects decimals
        "PartyA": phone,
        "PartyB": settings.MPESA_SHORTCODE,
        "PhoneNumber": phone,
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": account_reference,
        "TransactionDesc": transaction_desc,
    }

    headers = {"Authorization": f"Bearer {access_token}"}

    try:
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        data = response.json()
    except requests.RequestException as e:
        raise MpesaError(f"STK push request failed: {e}")

    if response.status_code != 200 or 'CheckoutRequestID' not in data:
        raise MpesaError(data.get('errorMessage', 'STK push was rejected by Safaricom'))

    return data