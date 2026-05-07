"""Settley backend API integration tests."""
import os
import time
import uuid
import pytest
import requests

BASE = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://settleys-game.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"


@pytest.fixture(scope="module")
def player():
    handle = f"TEST_t1_{uuid.uuid4().hex[:6]}"
    r = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15)
    assert r.status_code == 200, r.text
    p = r.json()
    assert p["pay_balance"] == 10000
    assert p["rolls_today"] == 0
    return p


@pytest.fixture()
def auth(player):
    return {"Authorization": f"DevUser {player['id']}"}


# ---- health & basics
def test_health():
    r = requests.get(f"{API}/health", timeout=10)
    assert r.status_code == 200
    assert r.json().get("ok") is True


def test_create_player_starting_state(player):
    assert player["id"]
    assert player["pay_balance"] == 10000
    assert player["position"] == 0
    assert player["bankrupted"] is False


def test_get_me_with_devuser(auth, player):
    r = requests.get(f"{API}/me", headers=auth, timeout=10)
    assert r.status_code == 200
    assert r.json()["id"] == player["id"]


def test_get_me_unauthorized():
    r = requests.get(f"{API}/me", timeout=10)
    assert r.status_code == 401


# ---- board
def test_board_returns_24_squares(auth):
    r = requests.get(f"{API}/board", headers=auth, timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert len(data["squares"]) == 24
    assert "pawns" in data
    # at least one PROPERTY square
    props = [s for s in data["squares"] if s["type"] == "PROPERTY"]
    assert len(props) == 18


# ---- roll
def test_roll_one(auth, player):
    r = requests.post(f"{API}/roll", json={"auto_remaining": False}, headers=auth, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert len(data["rolls"]) == 1
    # rolls_remaining decremented from previous; at this point should be <=9
    assert data["rolls_remaining"] <= 9


def test_roll_auto_remaining(auth):
    # second player to avoid contaminating shared state
    handle = f"TEST_auto_{uuid.uuid4().hex[:6]}"
    p = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15).json()
    h = {"Authorization": f"DevUser {p['id']}"}
    r = requests.post(f"{API}/roll", json={"auto_remaining": True}, headers=h, timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    # all 10 rolls should be consumed (unless bankrupted mid-way)
    assert data["rolls_remaining"] == 0 or data.get("bankrupted")


def test_roll_when_no_rolls_left(auth):
    # consume rest then attempt one more
    requests.post(f"{API}/roll", json={"auto_remaining": True}, headers=auth, timeout=30)
    r = requests.post(f"{API}/roll", json={"auto_remaining": False}, headers=auth, timeout=10)
    assert r.status_code == 400


# ---- buy share / activation / founder discount
def test_buy_shares_founder_discount_and_activation():
    handle = f"TEST_buy_{uuid.uuid4().hex[:6]}"
    p = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15).json()
    h = {"Authorization": f"DevUser {p['id']}"}

    board = requests.get(f"{API}/board", headers=h, timeout=15).json()
    # find a tier-1 property with 0 player_shares_held to ensure founder discount
    target = None
    for sq in board["squares"]:
        if sq.get("type") == "PROPERTY" and sq.get("tier") == 1 and sq.get("player_shares_held", 0) == 0:
            target = sq
            break
    if not target:
        # fallback: any tier-1 property
        target = next(s for s in board["squares"] if s.get("type") == "PROPERTY" and s.get("tier") == 1)

    pos = target["pos"]
    base_held = target["player_shares_held"]

    # Buy 5 shares — should be founder buy if not yet activated
    r1 = requests.post(f"{API}/buy-share", json={"pos": pos, "shares": 5}, headers=h, timeout=15)
    assert r1.status_code == 200, r1.text
    d1 = r1.json()
    assert d1["shares_bought"] == 5
    if base_held + 5 < 20:
        assert d1["founder_buy"] is True
        # tier 1 base $40-$56 → per share 50-70 PAY → 45-63 founder → 5 shares = 225-315
        assert 200 <= d1["cost"] <= 360, f"cost {d1['cost']} not in expected range"

    # Buy enough more to cross activation (need total 20 player shares on this pos)
    needed = max(0, 20 - (base_held + 5))
    if needed > 0:
        r2 = requests.post(f"{API}/buy-share", json={"pos": pos, "shares": needed}, headers=h, timeout=15)
        assert r2.status_code == 200, r2.text
        d2 = r2.json()
        assert d2["now_activated"] is True


def test_buy_shares_insufficient_pay():
    handle = f"TEST_poor_{uuid.uuid4().hex[:6]}"
    p = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15).json()
    h = {"Authorization": f"DevUser {p['id']}"}
    # try to buy 80 shares of tier-5 property (way over balance)
    board = requests.get(f"{API}/board", headers=h, timeout=15).json()
    pricey = next(s for s in board["squares"] if s.get("type") == "PROPERTY" and s.get("tier") == 5)
    r = requests.post(f"{API}/buy-share", json={"pos": pricey["pos"], "shares": 80}, headers=h, timeout=15)
    assert r.status_code == 400


def test_buy_shares_too_many():
    handle = f"TEST_over_{uuid.uuid4().hex[:6]}"
    p = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15).json()
    h = {"Authorization": f"DevUser {p['id']}"}
    r = requests.post(f"{API}/buy-share", json={"pos": 1, "shares": 999}, headers=h, timeout=15)
    assert r.status_code == 400


# ---- portfolio / leaderboard / co-owners
def test_portfolio(auth):
    r = requests.get(f"{API}/portfolio", headers=auth, timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert "pay_balance" in d
    assert "total_holdings_value_pay" in d
    assert d["net_worth_pay"] == d["pay_balance"] + d["total_holdings_value_pay"]


def test_leaderboard(auth, player):
    r = requests.get(f"{API}/leaderboard", headers=auth, timeout=15)
    assert r.status_code == 200
    rows = r.json()
    assert isinstance(rows, list)
    assert len(rows) > 0
    # sorted descending by net_worth_pay
    nws = [r["net_worth_pay"] for r in rows]
    assert nws == sorted(nws, reverse=True)
    # me is present
    assert any(r["player_id"] == player["id"] for r in rows)
    # bots present
    assert any(r["is_bot"] for r in rows)


def test_co_owners(auth):
    # buy a share then verify co-owners list contains me
    handle = f"TEST_co_{uuid.uuid4().hex[:6]}"
    p = requests.post(f"{API}/me", json={"handle": handle, "dev_mode": True}, timeout=15).json()
    h = {"Authorization": f"DevUser {p['id']}"}
    requests.post(f"{API}/buy-share", json={"pos": 2, "shares": 3}, headers=h, timeout=15)
    r = requests.get(f"{API}/co-owners/2", headers=h, timeout=15)
    assert r.status_code == 200
    rows = r.json()
    assert any(co["player_id"] == p["id"] and co["shares"] >= 3 for co in rows)


def test_tick(auth):
    r = requests.post(f"{API}/tick", headers=auth, timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True
    # idempotent within window
    r2 = requests.post(f"{API}/tick", headers=auth, timeout=15)
    assert r2.status_code == 200
