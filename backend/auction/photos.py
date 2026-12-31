import base64
import binascii
from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

from .domain import Problem


def portrait(value):
    if not value:
        return None
    if not isinstance(value, str) or len(value) > 2800000:
        raise Problem("Choose a JPEG, PNG or WebP image under 2 MB.")
    try:
        raw = base64.b64decode(value, validate=True)
        with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 16000000:
                raise Problem("Photo resolution is too large.")
            image.thumbnail((640, 800))
            photo = ImageOps.exif_transpose(image).convert("RGB")
            out = BytesIO()
            photo.save(out, format="WEBP", quality=80)
            return out.getvalue()
    except (
        OSError,
        binascii.Error,
        UnidentifiedImageError,
        Image.DecompressionBombError,
    ):
        raise Problem("Invalid photo.")
