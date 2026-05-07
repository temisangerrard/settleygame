"""
Settley — multiplayer Web3 board game backend.
- FastAPI + MongoDB (motor)
- Real CoinGecko prices
- Privy access-token verification (optional in dev)
- Game loop: 10 rolls/day, peer rent, founder/regular share buys, events, bankruptcy
"""
from fastapi import FastAPI, APIRouter, HTTPException, Header, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
import time
import uuid
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, EmailStr
import httpx
from cachetools import TTLCache
import jwt
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.backends import default_backend

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

PRIVY_APP_ID = os.environ.get("PRIVY_APP_ID", "")
PRIVY_VERIFICATION_KEY = os.environ.get("PRIVY_VERIFICATION_KEY", "")

logger = logging.getLogger("settley")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

# ---------- Constants & Game Data ----------
STARTING_PAY = 10000  # $100 USDT @ 1 PAY = $0.01
PASS_START_BONUS = 200  # PAY for passing START
DAILY_ROLLS = 10
RENT_RATE_PER_LANDING = 0.005  # 0.5% of co-owned share value
FOUNDER_DISCOUNT = 0.10  # 10% off pre-activation
ACTIVATION_THRESHOLD = 0.25  # 25% of player shares (80) = 20 shares
PLAYER_SHARES_PER_PROPERTY = 80
PLATFORM_SHARES_PER_PROPERTY = 20

# 24-square board
# Each property maps to a real coin (CoinGecko ID) + base USD price tier.
PROPERTIES = [
    # (pos, name, cg_id, symbol, tier, base_price_usd)
    # Prices tuned so a player with 10,000 PAY ($100) can buy meaningful share
    # quantities across tiers. Per-share PAY = base_price × 100 / 80.
    {"pos": 1, "name": "Algorand Avenue", "cg_id": "algorand", "symbol": "ALGO", "tier": 1, "base_price": 40},
    {"pos": 2, "name": "VeChain Street", "cg_id": "vechain", "symbol": "VET", "tier": 1, "base_price": 48},
    {"pos": 3, "name": "Polygon Plaza", "cg_id": "matic-network", "symbol": "MATIC", "tier": 1, "base_price": 56},
    {"pos": 4, "name": "Atom Boulevard", "cg_id": "cosmos", "symbol": "ATOM", "tier": 2, "base_price": 80},
    {"pos": 6, "name": "Near District", "cg_id": "near", "symbol": "NEAR", "tier": 2, "base_price": 96},
    {"pos": 7, "name": "Cardano Heights", "cg_id": "cardano", "symbol": "ADA", "tier": 2, "base_price": 112},
    {"pos": 8, "name": "Solana Square", "cg_id": "solana", "symbol": "SOL", "tier": 3, "base_price": 160},
    {"pos": 9, "name": "Avalanche Ave", "cg_id": "avalanche-2", "symbol": "AVAX", "tier": 3, "base_price": 184},
    {"pos": 11, "name": "Polkadot Place", "cg_id": "polkadot", "symbol": "DOT", "tier": 3, "base_price": 208},
    {"pos": 12, "name": "Chainlink Way", "cg_id": "chainlink", "symbol": "LINK", "tier": 3, "base_price": 240},
    {"pos": 13, "name": "Litecoin Lane", "cg_id": "litecoin", "symbol": "LTC", "tier": 4, "base_price": 320},
    {"pos": 14, "name": "XRP Tower", "cg_id": "ripple", "symbol": "XRP", "tier": 4, "base_price": 360},
    {"pos": 16, "name": "Uniswap Heights", "cg_id": "uniswap", "symbol": "UNI", "tier": 4, "base_price": 400},
    {"pos": 17, "name": "Bitcoin Cash Blvd", "cg_id": "bitcoin-cash", "symbol": "BCH", "tier": 4, "base_price": 464},
    {"pos": 18, "name": "Ethereum Manor", "cg_id": "ethereum", "symbol": "ETH", "tier": 5, "base_price": 680},
    {"pos": 19, "name": "Bitcoin Estate", "cg_id": "bitcoin", "symbol": "BTC", "tier": 5, "base_price": 800},
    {"pos": 21, "name": "Stellar Court", "cg_id": "stellar", "symbol": "XLM", "tier": 1, "base_price": 56},
    {"pos": 22, "name": "Aptos Garden", "cg_id": "aptos", "symbol": "APT", "tier": 2, "base_price": 120},
]

EVENT_SQUARES = {0: "START", 5: "EVENT", 10: "QUARANTINE", 15: "EVENT", 20: "TAX", 23: "EVENT"}

EVENT_CARDS = [
    # Crypto-degen flavor (the "real" stakes feel)
    {"id": "airdrop", "kind": "good", "title": "Airdrop!", "desc": "A protocol airdrops you 300 PAY.", "delta": 300},
    {"id": "rugged", "kind": "bad", "title": "Rugged.", "desc": "A meme coin you held collapses. Lose 250 PAY.", "delta": -250},
    {"id": "pump", "kind": "good", "title": "Lucky Pump", "desc": "Caught a 10x meme. +500 PAY.", "delta": 500},
    {"id": "gas-fees", "kind": "bad", "title": "Gas Fees", "desc": "Mainnet congestion. Lose 80 PAY.", "delta": -80},
    {"id": "hack", "kind": "bad", "title": "Bridge Hack", "desc": "Your bridge gets exploited. Lose 400 PAY.", "delta": -400},
    {"id": "yield", "kind": "good", "title": "DeFi Yield", "desc": "Yield farm pays. +150 PAY.", "delta": 150},
    {"id": "audit", "kind": "good", "title": "Successful Audit", "desc": "Your protocol gets a clean audit. +200 PAY.", "delta": 200},
    {"id": "liquidation", "kind": "bad", "title": "Liquidation", "desc": "Your leveraged position got liquidated. Lose 350 PAY.", "delta": -350},
    {"id": "vip", "kind": "good", "title": "VIP Round", "desc": "You got the seed round allocation. +600 PAY.", "delta": 600},
    {"id": "phishing", "kind": "bad", "title": "Phishing Hit", "desc": "You signed a malicious tx. Lose 150 PAY.", "delta": -150},
    # Macro / market events (ported from the original repo's eventCards.js)
    {"id": "market-boom", "kind": "good", "title": "Market Boom", "desc": "Risk-on. The whole table is feasting. +400 PAY.", "delta": 400},
    {"id": "market-crash", "kind": "bad", "title": "Market Crash", "desc": "Risk-off. Margin calls everywhere. -350 PAY.", "delta": -350},
    {"id": "interest-rate-cut", "kind": "good", "title": "Rate Cut", "desc": "Fed pivots. Liquidity returns. +250 PAY.", "delta": 250},
    {"id": "interest-rate-hike", "kind": "bad", "title": "Rate Hike", "desc": "Hawkish Fed. Carry trades unwind. -200 PAY.", "delta": -200},
    # Community-style events (ported and adapted)
    {"id": "bank-error", "kind": "good", "title": "Bank Error", "desc": "Bank credits your account in error. +250 PAY.", "delta": 250},
    {"id": "tax-refund", "kind": "good", "title": "Tax Refund", "desc": "Overpayment last quarter. +180 PAY.", "delta": 180},
    {"id": "medical-bills", "kind": "bad", "title": "Medical Bills", "desc": "Out-of-network. -300 PAY.", "delta": -300},
    {"id": "regulator-fine", "kind": "bad", "title": "Regulator Fine", "desc": "Wrong jurisdiction. -250 PAY.", "delta": -250},
]

TAX_AMOUNT = 200  # PAY when landing on TAX square

# ---------- Pydantic Models ----------
class Player(BaseModel):
    id: str
    handle: str
    email: Optional[str] = None
    wallet_address: Optional[str] = None
    privy_did: Optional[str] = None
    pay_balance: int
    position: int
    rolls_today: int
    rolls_date: str  # YYYY-MM-DD
    bankrupted: bool = False
    is_bot: bool = False
    created_at: datetime
    last_seen: datetime

class ShareHolding(BaseModel):
    player_id: str
    property_pos: int
    shares: int
    avg_buy_pay: float

class RollResult(BaseModel):
    dice: List[int]
    total: int
    new_position: int
    passed_start: bool
    landing: Dict[str, Any]
    pay_balance: int
    rolls_remaining: int

# ---------- App ----------
app = FastAPI(title="Settley")
api = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware, allow_credentials=True, allow_origins=["*"],
    allow_methods=["*"], allow_headers=["*"],
)

# ---------- Helpers ----------
def now_utc() -> datetime:
    return datetime.now(timezone.utc)

def today_str() -> str:
    return now_utc().strftime("%Y-%m-%d")

def gen_id() -> str:
    return str(uuid.uuid4())

def doc_to_player(doc) -> dict:
    if not doc:
        return None
    doc.pop("_id", None)
    return doc

# ---------- Auth ----------
async def get_current_player(authorization: Optional[str] = Header(None)) -> dict:
    """
    Resolve the current player.
    - If Authorization: Bearer <privy-token> AND verification key configured → verify.
    - Else if Authorization: DevUser <player_id> → look up player (dev fallback).
    - Else 401.
    """
    if not authorization:
        raise HTTPException(401, "missing authorization")
    parts = authorization.split(" ", 1)
    if len(parts) != 2:
        raise HTTPException(401, "bad authorization")
    scheme, value = parts[0], parts[1].strip()

    if scheme.lower() == "devuser":
        # Dev fallback - just look up by id
        p = await db.players.find_one({"id": value})
        if not p:
            raise HTTPException(401, "unknown dev user")
        return doc_to_player(p)

    if scheme.lower() == "bearer":
        if PRIVY_VERIFICATION_KEY and PRIVY_APP_ID:
            try:
                pub = serialization.load_pem_public_key(
                    PRIVY_VERIFICATION_KEY.encode(), backend=default_backend()
                )
                payload = jwt.decode(
                    value, pub, algorithms=["ES256"],
                    audience=PRIVY_APP_ID, issuer="privy.io",
                )
                privy_did = payload["sub"]
            except Exception as e:
                logger.warning(f"privy verify failed: {e}")
                raise HTTPException(401, "privy token verification failed")
            p = await db.players.find_one({"privy_did": privy_did})
            if not p:
                raise HTTPException(401, "no player for privy did; call /me first")
            return doc_to_player(p)
        else:
            # No verification key — accept token claim's sub if it parses, no signature check.
            # (Useful while user has not yet pasted Privy verification key.)
            try:
                payload = jwt.decode(value, options={"verify_signature": False})
                privy_did = payload.get("sub") or payload.get("did")
                if not privy_did:
                    raise HTTPException(401, "token has no sub")
                p = await db.players.find_one({"privy_did": privy_did})
                if not p:
                    raise HTTPException(401, "no player for privy did; call /me first")
                return doc_to_player(p)
            except HTTPException:
                raise
            except Exception:
                raise HTTPException(401, "could not decode token")

    raise HTTPException(401, "unsupported auth scheme")

# ---------- Coin price cache ----------
price_cache: TTLCache = TTLCache(maxsize=4, ttl=600)  # 10 min — CoinGecko free is heavily rate-limited

async def fetch_prices() -> Dict[str, Dict[str, float]]:
    if "all" in price_cache:
        return price_cache["all"]
    ids = ",".join(p["cg_id"] for p in PROPERTIES)
    try:
        async with httpx.AsyncClient(timeout=8.0) as c:
            r = await c.get(
                "https://api.coingecko.com/api/v3/simple/price",
                params={"ids": ids, "vs_currencies": "usd",
                        "include_24hr_change": "true"},
            )
            if r.status_code == 200:
                data = r.json()
                price_cache["all"] = data
                return data
    except Exception as e:
        logger.warning(f"coingecko fetch failed: {e}")
    return {}

def property_current_price(prop: dict, prices: Dict) -> float:
    """Property USD price scaled by underlying coin's % change vs reference (24h fallback).
    For game value: base_price × (1 + 24h_change/100 normalized).
    """
    coin = prices.get(prop["cg_id"], {})
    chg = coin.get("usd_24h_change", 0.0) or 0.0
    # multiplier: 1 + (24h_change% / 100), clamped
    mult = max(0.5, min(2.0, 1.0 + chg / 100.0))
    return round(prop["base_price"] * mult, 2)

# ---------- Seeders ----------
async def ensure_board_seeded():
    n = await db.properties.count_documents({})
    # Re-seed if count differs OR price drifted (we changed PROPERTIES values)
    if n == len(PROPERTIES):
        sample = await db.properties.find_one({"pos": PROPERTIES[0]["pos"]})
        if sample and sample.get("base_price_usd") == PROPERTIES[0]["base_price"]:
            return
    await db.properties.delete_many({})
    # also wipe holdings since old price basis is meaningless
    docs = []
    for p in PROPERTIES:
        docs.append({
            "id": gen_id(),
            "pos": p["pos"],
            "name": p["name"],
            "cg_id": p["cg_id"],
            "symbol": p["symbol"],
            "tier": p["tier"],
            "base_price_usd": p["base_price"],
            "platform_shares_held": PLATFORM_SHARES_PER_PROPERTY,
            "created_at": now_utc(),
        })
    await db.properties.insert_many(docs)
    logger.info(f"seeded {len(docs)} properties")

async def ensure_bots():
    """Always have at least 4 bots so the board feels alive."""
    bots = await db.players.count_documents({"is_bot": True, "bankrupted": False})
    needed = 4 - bots
    if needed <= 0:
        return
    bot_handles = ["whaleboi.eth", "satoshi.fan", "degen42", "diamondhands",
                   "lp_farmer", "rektpilled", "based.degen", "moonbot"]
    for i in range(needed):
        handle = random.choice(bot_handles) + str(random.randint(10, 99))
        bot = {
            "id": gen_id(),
            "handle": handle,
            "email": None,
            "wallet_address": None,
            "privy_did": None,
            "pay_balance": STARTING_PAY,
            "position": random.randint(0, 23),
            "rolls_today": 0,
            "rolls_date": today_str(),
            "bankrupted": False,
            "is_bot": True,
            "created_at": now_utc(),
            "last_seen": now_utc(),
        }
        await db.players.insert_one(bot)
        # Each bot pre-buys some shares so the board feels alive
        props = await db.properties.find().to_list(100)
        random.shuffle(props)
        for p in props[: random.randint(2, 5)]:
            shares = random.randint(2, 8)
            await db.holdings.insert_one({
                "id": gen_id(),
                "player_id": bot["id"],
                "property_pos": p["pos"],
                "shares": shares,
                "avg_buy_pay": p["base_price_usd"] * 0.01 / 80,
                "created_at": now_utc(),
            })
    logger.info(f"seeded {needed} bots")

# ---------- Game logic helpers ----------
async def get_property(pos: int):
    p = await db.properties.find_one({"pos": pos})
    if p:
        p.pop("_id", None)
    return p

async def co_owners_and_shares(pos: int) -> List[Dict]:
    cur = db.holdings.find({"property_pos": pos})
    res = []
    async for h in cur:
        h.pop("_id", None)
        res.append(h)
    return res

async def total_player_shares(pos: int) -> int:
    pipeline = [
        {"$match": {"property_pos": pos}},
        {"$group": {"_id": None, "n": {"$sum": "$shares"}}},
    ]
    async for r in db.holdings.aggregate(pipeline):
        return r["n"]
    return 0

def is_activated(total_player_shares_count: int) -> bool:
    return total_player_shares_count >= int(PLAYER_SHARES_PER_PROPERTY * ACTIVATION_THRESHOLD)

def usd_to_pay(usd: float) -> int:
    return int(round(usd * 100))  # 1 USD = 100 PAY

def share_price_pay(prop_value_usd: float, founder: bool) -> int:
    per_share_usd = prop_value_usd / 80.0
    pay = usd_to_pay(per_share_usd)
    if founder:
        pay = int(round(pay * (1 - FOUNDER_DISCOUNT)))
    return max(1, pay)

async def settle_rent_on_landing(player: dict, prop: dict, prop_price_usd: float) -> Dict:
    """If property is activated and player isn't sole owner, charge rent in PAY.
    Returns receipt dict."""
    holdings = await co_owners_and_shares(prop["pos"])
    other_owners = [h for h in holdings if h["player_id"] != player["id"]]
    if not other_owners:
        return {"rent_paid": 0, "rent_split": []}
    other_shares = sum(h["shares"] for h in other_owners)
    if other_shares == 0:
        return {"rent_paid": 0, "rent_split": []}

    # 0.5% × value owned by OTHERS (not by us)
    rent_pay = int(round(prop_price_usd * RENT_RATE_PER_LANDING * (other_shares / 80.0) * 100))
    if rent_pay <= 0:
        return {"rent_paid": 0, "rent_split": []}

    # Forced liquidation if not enough PAY
    if player["pay_balance"] < rent_pay:
        liquidated = await forced_liquidate(player, rent_pay - player["pay_balance"])
        # Re-fetch player
        player_doc = await db.players.find_one({"id": player["id"]})
        player.update({"pay_balance": player_doc["pay_balance"], "bankrupted": player_doc["bankrupted"]})
        if player["bankrupted"]:
            return {"rent_paid": 0, "rent_split": [], "bankrupted": True, "liquidated": liquidated}

    if player["pay_balance"] < rent_pay:
        return {"rent_paid": 0, "rent_split": [], "insufficient": True}

    await db.players.update_one(
        {"id": player["id"]}, {"$inc": {"pay_balance": -rent_pay}}
    )
    player["pay_balance"] -= rent_pay
    split = []
    for h in other_owners:
        share_of_rent = int(round(rent_pay * (h["shares"] / other_shares)))
        if share_of_rent > 0:
            await db.players.update_one(
                {"id": h["player_id"]}, {"$inc": {"pay_balance": share_of_rent}}
            )
            split.append({"player_id": h["player_id"], "shares": h["shares"], "pay": share_of_rent})
    return {"rent_paid": rent_pay, "rent_split": split}

async def forced_liquidate(player: dict, pay_needed: int) -> List[Dict]:
    """Sell cheapest shares first until enough to cover or bankrupt."""
    cur = db.holdings.find({"player_id": player["id"]}).sort("avg_buy_pay", 1)
    sold = []
    pid = player["id"]
    raised = 0
    async for h in cur:
        if raised >= pay_needed:
            break
        prop = await db.properties.find_one({"pos": h["property_pos"]})
        prices = await fetch_prices()
        cur_price_usd = property_current_price(
            {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
        )
        per_share_pay = share_price_pay(cur_price_usd, founder=False)
        # Sell at 90% of current price (forced sale slippage)
        per_share_pay = int(per_share_pay * 0.9)
        shares_to_sell = h["shares"]
        for n in range(1, h["shares"] + 1):
            if per_share_pay * n >= (pay_needed - raised):
                shares_to_sell = n
                break
        proceeds = per_share_pay * shares_to_sell
        # Update holding
        new_shares = h["shares"] - shares_to_sell
        if new_shares > 0:
            await db.holdings.update_one({"id": h["id"]}, {"$set": {"shares": new_shares}})
        else:
            await db.holdings.delete_one({"id": h["id"]})
        await db.players.update_one({"id": pid}, {"$inc": {"pay_balance": proceeds}})
        raised += proceeds
        sold.append({"property_pos": h["property_pos"], "shares": shares_to_sell, "pay": proceeds})

    # Still not enough → bankruptcy
    if raised < pay_needed:
        await db.players.update_one({"id": pid}, {"$set": {"bankrupted": True}})
        # Liquidate all remaining holdings
        rem = db.holdings.find({"player_id": pid})
        async for h in rem:
            prop = await db.properties.find_one({"pos": h["property_pos"]})
            prices = await fetch_prices()
            cur_price_usd = property_current_price(
                {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
            )
            per_share_pay = int(share_price_pay(cur_price_usd, False) * 0.9)
            proceeds = per_share_pay * h["shares"]
            await db.players.update_one({"id": pid}, {"$inc": {"pay_balance": proceeds}})
            await db.holdings.delete_one({"id": h["id"]})
            sold.append({"property_pos": h["property_pos"], "shares": h["shares"], "pay": proceeds, "bankruptcy": True})
    return sold

# ---------- Endpoints ----------
class CreateOrFetchMeReq(BaseModel):
    handle: Optional[str] = None
    email: Optional[str] = None
    wallet_address: Optional[str] = None
    privy_did: Optional[str] = None
    dev_mode: bool = False  # if true and no privy_did, create local player with handle

@api.post("/me")
async def create_or_fetch_me(req: CreateOrFetchMeReq):
    """Idempotent. Looks up player by privy_did or by handle (dev), creates if absent."""
    await ensure_board_seeded()
    await ensure_bots()
    player = None
    if req.privy_did:
        player = await db.players.find_one({"privy_did": req.privy_did})
    if not player and req.dev_mode and req.handle:
        player = await db.players.find_one({"handle": req.handle, "is_bot": False})
    if not player:
        if not (req.handle or req.email or req.privy_did):
            raise HTTPException(400, "must provide handle, email or privy_did")
        handle = (req.handle or (req.email.split("@")[0] if req.email else "anon")).strip()[:24]
        # ensure unique handle
        n = 0
        base = handle
        while await db.players.find_one({"handle": handle}):
            n += 1
            handle = f"{base}{n}"
        player = {
            "id": gen_id(),
            "handle": handle,
            "email": req.email,
            "wallet_address": req.wallet_address,
            "privy_did": req.privy_did,
            "pay_balance": STARTING_PAY,
            "position": 0,
            "rolls_today": 0,
            "rolls_date": today_str(),
            "bankrupted": False,
            "is_bot": False,
            "created_at": now_utc(),
            "last_seen": now_utc(),
        }
        await db.players.insert_one(dict(player))
    else:
        player = doc_to_player(player)
        # Update wallet address / last seen
        upd = {"last_seen": now_utc()}
        if req.wallet_address and player.get("wallet_address") != req.wallet_address:
            upd["wallet_address"] = req.wallet_address
        if req.email and not player.get("email"):
            upd["email"] = req.email
        await db.players.update_one({"id": player["id"]}, {"$set": upd})
        player.update(upd)
    return player

@api.get("/me")
async def get_me(player: dict = Depends(get_current_player)):
    return player

@api.get("/board")
async def get_board(player: dict = Depends(get_current_player)):
    """Return board: 24 squares with property info + activation state + co-owners count."""
    prices = await fetch_prices()
    props = await db.properties.find().to_list(100)
    by_pos = {p["pos"]: p for p in props}
    squares = []
    for pos in range(24):
        sq = {"pos": pos}
        ev = EVENT_SQUARES.get(pos)
        if ev:
            sq["type"] = ev
            squares.append(sq)
            continue
        prop = by_pos.get(pos)
        if not prop:
            sq["type"] = "EVENT"
            squares.append(sq)
            continue
        prop.pop("_id", None)
        cur_usd = property_current_price(
            {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
        )
        held = await total_player_shares(pos)
        coin = prices.get(prop["cg_id"], {})
        sq.update({
            "type": "PROPERTY",
            "name": prop["name"],
            "symbol": prop["symbol"],
            "cg_id": prop["cg_id"],
            "tier": prop["tier"],
            "base_price_usd": prop["base_price_usd"],
            "current_price_usd": cur_usd,
            "spot_usd": coin.get("usd"),
            "change_24h": coin.get("usd_24h_change"),
            "player_shares_held": held,
            "activated": is_activated(held),
            "share_price_pay": share_price_pay(cur_usd, founder=not is_activated(held)),
            "founder": not is_activated(held),
        })
        squares.append(sq)
    # also include a list of online players for pawn rendering
    others = await db.players.find({"bankrupted": False}).to_list(50)
    pawns = [{"id": o["id"], "handle": o["handle"], "position": o["position"],
              "is_bot": o["is_bot"], "is_me": o["id"] == player["id"]} for o in others]
    return {"squares": squares, "pawns": pawns, "me": player}

@api.get("/prices")
async def get_prices_ribbon():
    prices = await fetch_prices()
    out = []
    for p in PROPERTIES:
        coin = prices.get(p["cg_id"], {})
        out.append({
            "symbol": p["symbol"],
            "name": p["name"],
            "spot_usd": coin.get("usd"),
            "change_24h": coin.get("usd_24h_change"),
        })
    return out

class RollReq(BaseModel):
    auto_remaining: bool = False  # if true, roll all remaining at once

def reset_rolls_if_new_day(player: dict) -> dict:
    if player.get("rolls_date") != today_str():
        player["rolls_today"] = 0
        player["rolls_date"] = today_str()
    return player

@api.post("/roll")
async def roll(req: RollReq, player: dict = Depends(get_current_player)):
    if player.get("bankrupted"):
        raise HTTPException(400, "you are bankrupted")
    player = reset_rolls_if_new_day(player)
    if player["rolls_today"] >= DAILY_ROLLS:
        raise HTTPException(400, "no rolls left today")
    rolls_to_do = (DAILY_ROLLS - player["rolls_today"]) if req.auto_remaining else 1
    results = []
    prices = await fetch_prices()

    for _ in range(rolls_to_do):
        if player.get("bankrupted"):
            break
        d1, d2 = random.randint(1, 6), random.randint(1, 6)
        total = d1 + d2
        old_pos = player["position"]
        new_pos = (old_pos + total) % 24
        passed_start = new_pos <= old_pos and not (old_pos == 0 and total == 0)
        delta = 0
        if passed_start:
            delta += PASS_START_BONUS

        landing: Dict[str, Any] = {"pos": new_pos}
        ev = EVENT_SQUARES.get(new_pos)
        if ev == "START":
            delta += PASS_START_BONUS  # extra for landing exactly
            landing.update({"kind": "START", "bonus_pay": PASS_START_BONUS * 2})
        elif ev == "QUARANTINE":
            landing.update({"kind": "QUARANTINE", "msg": "Just visiting."})
        elif ev == "TAX":
            delta -= TAX_AMOUNT
            landing.update({"kind": "TAX", "loss_pay": TAX_AMOUNT})
        elif ev == "EVENT":
            card = random.choice(EVENT_CARDS)
            delta += card["delta"]
            landing.update({"kind": "EVENT", "card": card})
        else:
            # Property
            prop = await get_property(new_pos)
            if prop:
                cur_usd = property_current_price(
                    {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
                )
                held = await total_player_shares(new_pos)
                act = is_activated(held)
                landing.update({
                    "kind": "PROPERTY",
                    "name": prop["name"], "symbol": prop["symbol"],
                    "tier": prop["tier"], "current_price_usd": cur_usd,
                    "activated": act, "founder": not act,
                    "share_price_pay": share_price_pay(cur_usd, founder=not act),
                    "player_shares_held": held,
                    "co_owners_count": await db.holdings.count_documents({"property_pos": new_pos}),
                })
                # Apply pending PAY change before rent
                if delta != 0:
                    await db.players.update_one({"id": player["id"]}, {"$inc": {"pay_balance": delta}})
                    player["pay_balance"] += delta
                    delta = 0
                # Charge rent if activated AND player owns < 100% of others
                if act:
                    receipt = await settle_rent_on_landing(player, prop, cur_usd)
                    landing["rent"] = receipt
        # Apply remaining delta
        if delta != 0:
            await db.players.update_one({"id": player["id"]}, {"$inc": {"pay_balance": delta}})
            player["pay_balance"] += delta
        # Update position & rolls
        player["position"] = new_pos
        player["rolls_today"] += 1
        await db.players.update_one(
            {"id": player["id"]},
            {"$set": {"position": new_pos, "rolls_today": player["rolls_today"],
                      "rolls_date": player["rolls_date"], "last_seen": now_utc()}},
        )
        results.append({
            "dice": [d1, d2], "total": total, "old_position": old_pos,
            "new_position": new_pos, "passed_start": passed_start,
            "landing": landing, "pay_balance": player["pay_balance"],
        })

    return {
        "rolls": results,
        "rolls_remaining": DAILY_ROLLS - player["rolls_today"],
        "pay_balance": player["pay_balance"],
        "bankrupted": player.get("bankrupted", False),
    }

class BuyReq(BaseModel):
    pos: int
    shares: int

@api.post("/buy-share")
async def buy_share(req: BuyReq, player: dict = Depends(get_current_player)):
    if player.get("bankrupted"):
        raise HTTPException(400, "bankrupted")
    if req.shares < 1 or req.shares > 80:
        raise HTTPException(400, "invalid shares count")
    prop = await get_property(req.pos)
    if not prop:
        raise HTTPException(404, "property not found")
    held = await total_player_shares(req.pos)
    if held + req.shares > PLAYER_SHARES_PER_PROPERTY:
        raise HTTPException(400, "not enough shares available")
    prices = await fetch_prices()
    cur_usd = property_current_price(
        {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
    )
    per_share = share_price_pay(cur_usd, founder=not is_activated(held))
    cost = per_share * req.shares
    if player["pay_balance"] < cost:
        raise HTTPException(400, f"insufficient pay (need {cost})")

    await db.players.update_one({"id": player["id"]}, {"$inc": {"pay_balance": -cost}})
    # upsert holding
    existing = await db.holdings.find_one({"player_id": player["id"], "property_pos": req.pos})
    if existing:
        new_shares = existing["shares"] + req.shares
        new_avg = ((existing["shares"] * existing["avg_buy_pay"]) + (req.shares * per_share)) / new_shares
        await db.holdings.update_one(
            {"id": existing["id"]},
            {"$set": {"shares": new_shares, "avg_buy_pay": new_avg}},
        )
    else:
        await db.holdings.insert_one({
            "id": gen_id(), "player_id": player["id"], "property_pos": req.pos,
            "shares": req.shares, "avg_buy_pay": per_share, "created_at": now_utc(),
        })
    new_balance = player["pay_balance"] - cost
    return {"cost": cost, "shares_bought": req.shares, "pay_balance": new_balance,
            "founder_buy": not is_activated(held), "per_share_pay": per_share,
            "now_activated": is_activated(held + req.shares) and not is_activated(held)}

@api.get("/portfolio")
async def portfolio(player: dict = Depends(get_current_player)):
    cur = db.holdings.find({"player_id": player["id"]})
    prices = await fetch_prices()
    items = []
    total_value_pay = 0
    async for h in cur:
        h.pop("_id", None)
        prop = await get_property(h["property_pos"])
        if not prop:
            continue
        cur_usd = property_current_price(
            {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
        )
        per_share_pay_now = share_price_pay(cur_usd, founder=False)
        cur_value = per_share_pay_now * h["shares"]
        total_value_pay += cur_value
        items.append({
            "property_pos": h["property_pos"],
            "name": prop["name"], "symbol": prop["symbol"], "tier": prop["tier"],
            "shares": h["shares"], "avg_buy_pay": h["avg_buy_pay"],
            "current_per_share_pay": per_share_pay_now,
            "current_value_pay": cur_value,
            "pl_pay": cur_value - int(h["avg_buy_pay"] * h["shares"]),
            "current_price_usd": cur_usd,
        })
    return {
        "pay_balance": player["pay_balance"],
        "total_holdings_value_pay": total_value_pay,
        "net_worth_pay": player["pay_balance"] + total_value_pay,
        "holdings": sorted(items, key=lambda x: -x["current_value_pay"]),
    }

@api.get("/co-owners/{pos}")
async def co_owners(pos: int, player: dict = Depends(get_current_player)):
    holdings = await co_owners_and_shares(pos)
    out = []
    for h in holdings:
        p = await db.players.find_one({"id": h["player_id"]})
        if not p:
            continue
        out.append({
            "player_id": h["player_id"],
            "handle": p["handle"],
            "is_bot": p.get("is_bot", False),
            "is_me": h["player_id"] == player["id"],
            "shares": h["shares"],
        })
    return sorted(out, key=lambda x: -x["shares"])

@api.get("/leaderboard")
async def leaderboard(player: dict = Depends(get_current_player)):
    """Compute net worth for all players."""
    prices = await fetch_prices()
    cur = db.players.find({"bankrupted": False})
    rows = []
    async for p in cur:
        p.pop("_id", None)
        # compute holdings value
        h_cur = db.holdings.find({"player_id": p["id"]})
        val = 0
        async for h in h_cur:
            prop = await get_property(h["property_pos"])
            if not prop: continue
            cur_usd = property_current_price(
                {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
            )
            val += share_price_pay(cur_usd, founder=False) * h["shares"]
        rows.append({
            "player_id": p["id"], "handle": p["handle"], "is_bot": p.get("is_bot", False),
            "is_me": p["id"] == player["id"],
            "pay_balance": p["pay_balance"], "holdings_value_pay": val,
            "net_worth_pay": p["pay_balance"] + val,
        })
    rows.sort(key=lambda r: -r["net_worth_pay"])
    for i, r in enumerate(rows):
        r["rank"] = i + 1
    return rows[:50]

# ---------- Bot tick (random rolls every minute via lazy trigger) ----------
async def tick_bots():
    """Move bots probabilistically when called. Idempotent via timestamp."""
    last = await db.meta.find_one({"k": "last_bot_tick"})
    now = now_utc()
    if last:
        prev = last["v"]
        # Mongo strips tzinfo on read; coerce to UTC-aware to match `now`.
        if prev.tzinfo is None:
            prev = prev.replace(tzinfo=timezone.utc)
        if (now - prev).total_seconds() < 30:
            return
    await db.meta.update_one({"k": "last_bot_tick"}, {"$set": {"v": now}}, upsert=True)
    bots = await db.players.find({"is_bot": True, "bankrupted": False}).to_list(20)
    prices = await fetch_prices()
    for bot in bots:
        if random.random() < 0.6:  # 60% of bots move per tick
            d1, d2 = random.randint(1, 6), random.randint(1, 6)
            total = d1 + d2
            new_pos = (bot["position"] + total) % 24
            delta = 0
            if new_pos < bot["position"]:
                delta += PASS_START_BONUS
            ev = EVENT_SQUARES.get(new_pos)
            if ev == "TAX":
                delta -= TAX_AMOUNT
            elif ev == "EVENT":
                card = random.choice(EVENT_CARDS)
                delta += card["delta"]
            else:
                prop = await get_property(new_pos)
                if prop:
                    held = await total_player_shares(new_pos)
                    if is_activated(held):
                        cur_usd = property_current_price(
                            {"cg_id": prop["cg_id"], "base_price": prop["base_price_usd"]}, prices
                        )
                        await settle_rent_on_landing(bot, prop, cur_usd)
                        bot = await db.players.find_one({"id": bot["id"]})
                        bot.pop("_id", None)
            await db.players.update_one(
                {"id": bot["id"]},
                {"$set": {"position": new_pos, "last_seen": now_utc()},
                 "$inc": {"pay_balance": delta}},
            )

@api.post("/tick")
async def manual_tick():
    await tick_bots()
    return {"ok": True}

@api.get("/health")
async def health():
    await ensure_board_seeded()
    return {"ok": True, "ts": now_utc().isoformat()}

app.include_router(api)

@app.on_event("startup")
async def on_startup():
    await ensure_board_seeded()
    await ensure_bots()
    logger.info("settley backend ready")

@app.on_event("shutdown")
async def on_shutdown():
    client.close()
