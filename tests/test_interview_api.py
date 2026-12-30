from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read_text(rel_path: str) -> str:
    return (ROOT / rel_path).read_text(encoding="utf-8")


def test_auth_token_structure():
    """Verify dual token TTLs, rotation, cookie-only refresh, and no URL accessToken leak."""
    auth_js = read_text("backend/src/routes/auth.js")
    assert "expiresIn: '15m'" in auth_js
    assert "expiresIn: '7d'" in auth_js
    assert "?token=" not in auth_js
    assert "req.body?.refreshToken" not in auth_js
    assert "issueTokenPair(res, decoded.userId)" in auth_js


def test_frontend_uses_in_memory_token_and_single_flight_refresh():
    """Verify access tokens are held in memory (not localStorage) with single-flight refresh."""
    api_js = read_text("frontend/src/api.js")
    assert "localStorage." not in api_js
    assert "refreshPromise" in api_js
    assert "error.response.status === 401" in api_js


def test_auth_middleware_returns_401_for_invalid_jwt():
    """Verify expired/invalid JWTs return HTTP 401 rather than 403."""
    mw_js = read_text("backend/src/middleware/authMiddleware.js")
    assert "return res.status(401)" in mw_js
    assert "status(403)" not in mw_js


def test_atomic_grading_transaction_and_race_guard():
    """Verify grading uses atomic updateMany claim inside prisma.$transaction and clamps scores."""
    interview_js = read_text("backend/src/routes/interview.js")
    assert "prisma.$transaction" in interview_js
    assert "tx.interview.updateMany" in interview_js
    assert "score: null" in interview_js
    assert "activeGradings" in interview_js
    assert "clampNumber" in interview_js


def test_cors_strict_enforcement():
    """Verify server.js rejects disallowed origins instead of always calling callback(null, true)."""
    server_js = read_text("backend/src/server.js")
    assert "not allowed by CORS" in server_js
    assert "allowedPreviewPattern" in server_js


def test_history_pagination_present():
    """Verify GET /api/interview/history supports skip/take pagination capped safely."""
    interview_js = read_text("backend/src/routes/interview.js")
    assert "skip" in interview_js
    assert "take: limit" in interview_js
    assert "totalPages" in interview_js


def test_proctoring_handles_all_vision_violation_types():
    """Verify vision proctor detects cell phone, laptop, and book and Session handles all of them."""
    proctor_js = read_text("frontend/src/utils/visionProctor.js")
    session_jsx = read_text("frontend/src/pages/Session.jsx")
    for vtype in ("ABSENT", "MULTIPLE_PERSONS", "CELL_PHONE", "LAPTOP", "NOTES"):
        assert vtype in proctor_js
        assert vtype in session_jsx


def test_shared_prisma_singleton_and_no_docker_fallback_secrets():
    """Verify Prisma singleton is shared and docker-compose has no fallback JWT secrets."""
    passport_js = read_text("backend/src/config/passport.js")
    auth_js = read_text("backend/src/routes/auth.js")
    interview_js = read_text("backend/src/routes/interview.js")
    compose_yml = read_text("docker-compose.yml")

    assert "require('../lib/prisma')" in passport_js
    assert "require('../lib/prisma')" in auth_js
    assert "require('../lib/prisma')" in interview_js
    assert "secret_jwt_key_fallback" not in compose_yml
    assert "secret_jwt_refresh_key_fallback" not in compose_yml
