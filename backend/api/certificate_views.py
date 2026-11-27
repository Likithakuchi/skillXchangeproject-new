from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import certificates_col
from .utils import (
    serialize_doc, serialize_docs, login_required
)


@api_view(['GET'])
@login_required
def get_my_certificates(request):
    user = request.user_obj
    user_id = user.get('_id')
    certs = certificates_col.find({'student_id': user_id}, sort=[('created_at', -1)])
    return Response({'certificates': serialize_docs(certs)})


@api_view(['GET'])
def get_certificate_details(request, cert_id):
    cert = certificates_col.find_one({
        '$or': [
            {'_id': cert_id},
            {'certificate_number': cert_id}
        ]
    })
    if not cert:
        return Response({'error': 'Certificate not found or verification link invalid.'}, status=status.HTTP_404_NOT_FOUND)
    return Response({'certificate': serialize_doc(cert)})
