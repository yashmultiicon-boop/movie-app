from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# TMDB API Configuration
TMDB_API_KEY = os.environ.get('TMDB_API_KEY')
TMDB_BASE_URL = "https://api.themoviedb.org/3"

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class Favorite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    movie_id: int
    movie_data: dict
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FavoriteCreate(BaseModel):
    user_id: str
    movie_id: int
    movie_data: dict

class Watchlist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    movie_id: int
    movie_data: dict
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WatchlistCreate(BaseModel):
    user_id: str
    movie_id: int
    movie_data: dict

# TMDB API Routes
@api_router.get("/movies/trending")
async def get_trending_movies(page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/trending/movie/week",
            params={"api_key": TMDB_API_KEY, "page": page}
        )
        return response.json()

@api_router.get("/movies/popular")
async def get_popular_movies(page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/popular",
            params={"api_key": TMDB_API_KEY, "page": page}
        )
        return response.json()

@api_router.get("/movies/top-rated")
async def get_top_rated_movies(page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/top_rated",
            params={"api_key": TMDB_API_KEY, "page": page}
        )
        return response.json()

@api_router.get("/movies/now-playing")
async def get_now_playing_movies(page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/now_playing",
            params={"api_key": TMDB_API_KEY, "page": page}
        )
        return response.json()

@api_router.get("/movies/upcoming")
async def get_upcoming_movies(page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/upcoming",
            params={"api_key": TMDB_API_KEY, "page": page}
        )
        return response.json()

@api_router.get("/movies/search")
async def search_movies(query: str, page: int = 1):
    if not query:
        raise HTTPException(status_code=400, detail="Query parameter is required")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/search/movie",
            params={"api_key": TMDB_API_KEY, "query": query, "page": page}
        )
        return response.json()

@api_router.get("/movies/{movie_id}")
async def get_movie_details(movie_id: int):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/movie/{movie_id}",
            params={"api_key": TMDB_API_KEY, "append_to_response": "credits,videos,similar"}
        )
        return response.json()

@api_router.get("/movies/genre/{genre_id}")
async def get_movies_by_genre(genre_id: int, page: int = 1):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/discover/movie",
            params={"api_key": TMDB_API_KEY, "with_genres": genre_id, "page": page, "sort_by": "popularity.desc"}
        )
        return response.json()

@api_router.get("/genres")
async def get_genres():
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TMDB_BASE_URL}/genre/movie/list",
            params={"api_key": TMDB_API_KEY}
        )
        return response.json()

# Favorites Routes
@api_router.post("/favorites", response_model=Favorite)
async def add_favorite(input: FavoriteCreate):
    # Check if already exists
    existing = await db.favorites.find_one({
        "user_id": input.user_id,
        "movie_id": input.movie_id
    }, {"_id": 0})
    
    if existing:
        return existing
    
    favorite_obj = Favorite(**input.model_dump())
    doc = favorite_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.favorites.insert_one(doc)
    return favorite_obj

@api_router.delete("/favorites/{user_id}/{movie_id}")
async def remove_favorite(user_id: str, movie_id: int):
    result = await db.favorites.delete_one({
        "user_id": user_id,
        "movie_id": movie_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    return {"message": "Favorite removed"}

@api_router.get("/favorites/{user_id}", response_model=List[Favorite])
async def get_favorites(user_id: str):
    favorites = await db.favorites.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    for fav in favorites:
        if isinstance(fav['timestamp'], str):
            fav['timestamp'] = datetime.fromisoformat(fav['timestamp'])
    
    return favorites

@api_router.get("/favorites/{user_id}/check/{movie_id}")
async def check_favorite(user_id: str, movie_id: int):
    exists = await db.favorites.find_one({
        "user_id": user_id,
        "movie_id": movie_id
    })
    
    return {"is_favorite": exists is not None}

# Watchlist Routes
@api_router.post("/watchlist", response_model=Watchlist)
async def add_to_watchlist(input: WatchlistCreate):
    # Check if already exists
    existing = await db.watchlist.find_one({
        "user_id": input.user_id,
        "movie_id": input.movie_id
    }, {"_id": 0})
    
    if existing:
        return existing
    
    watchlist_obj = Watchlist(**input.model_dump())
    doc = watchlist_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.watchlist.insert_one(doc)
    return watchlist_obj

@api_router.delete("/watchlist/{user_id}/{movie_id}")
async def remove_from_watchlist(user_id: str, movie_id: int):
    result = await db.watchlist.delete_one({
        "user_id": user_id,
        "movie_id": movie_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Watchlist item not found")
    
    return {"message": "Removed from watchlist"}

@api_router.get("/watchlist/{user_id}", response_model=List[Watchlist])
async def get_watchlist(user_id: str):
    watchlist = await db.watchlist.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    for item in watchlist:
        if isinstance(item['timestamp'], str):
            item['timestamp'] = datetime.fromisoformat(item['timestamp'])
    
    return watchlist

@api_router.get("/watchlist/{user_id}/check/{movie_id}")
async def check_watchlist(user_id: str, movie_id: int):
    exists = await db.watchlist.find_one({
        "user_id": user_id,
        "movie_id": movie_id
    })
    
    return {"in_watchlist": exists is not None}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()