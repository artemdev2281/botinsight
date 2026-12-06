from datetime import UTC, datetime, timedelta
from hashlib import sha256
from uuid import uuid4

import jwt

from config import AUTH_SECRET_KEY

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_TTL = timedelta(minutes=15)
REFRESH_TOKEN_TTL = timedelta(days=7)


def _signing_key() -> str:
    if len(AUTH_SECRET_KEY.encode("utf-8")) < 32:
        raise RuntimeError("AUTH_SECRET_KEY must contain at least 32 bytes")
    return AUTH_SECRET_KEY


def create_access_token(user_id: int) -> str:
    expires_at = datetime.now(UTC) + ACCESS_TOKEN_TTL
    claims = {"sub": str(user_id), "exp": expires_at, "jti": str(uuid4())}
    return jwt.encode(claims, _signing_key(), algorithm=JWT_ALGORITHM)


def read_access_token(token: str) -> int:
    claims = jwt.decode(
        token, _signing_key(), algorithms=[JWT_ALGORITHM], options={"require": ["sub", "exp"]}
    )
    user_id = int(claims["sub"])
    if not 1 <= user_id <= 2_147_483_647:
        raise jwt.InvalidTokenError("Invalid user ID")
    return user_id


def hash_refresh_token(token: str) -> str:
    return sha256(token.encode("utf-8")).hexdigest()
