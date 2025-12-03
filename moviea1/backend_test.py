import requests
import sys
import json
from datetime import datetime

class MovieAPITester:
    def __init__(self, base_url="https://cinevibe-4.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_user_id = f"test_user_{datetime.now().strftime('%H%M%S')}"
        self.test_movie_id = 550  # Fight Club - reliable test movie

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and 'results' in response_data:
                        print(f"   Results count: {len(response_data.get('results', []))}")
                    elif isinstance(response_data, list):
                        print(f"   Items count: {len(response_data)}")
                except:
                    pass
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")

            return success, response.json() if response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_tmdb_endpoints(self):
        """Test all TMDB movie endpoints"""
        print("\n" + "="*50)
        print("TESTING TMDB MOVIE ENDPOINTS")
        print("="*50)
        
        # Test trending movies
        self.run_test("Trending Movies", "GET", "movies/trending", 200)
        
        # Test popular movies
        self.run_test("Popular Movies", "GET", "movies/popular", 200)
        
        # Test top rated movies
        self.run_test("Top Rated Movies", "GET", "movies/top-rated", 200)
        
        # Test now playing movies
        self.run_test("Now Playing Movies", "GET", "movies/now-playing", 200)
        
        # Test upcoming movies
        self.run_test("Upcoming Movies", "GET", "movies/upcoming", 200)
        
        # Test search movies
        self.run_test("Search Movies", "GET", "movies/search", 200, params={"query": "batman"})
        
        # Test search without query (should fail)
        self.run_test("Search Movies (No Query)", "GET", "movies/search", 400)
        
        # Test movie details
        self.run_test("Movie Details", "GET", f"movies/{self.test_movie_id}", 200)
        
        # Test genres
        self.run_test("Movie Genres", "GET", "genres", 200)
        
        # Test movies by genre (Action = 28)
        self.run_test("Movies by Genre", "GET", "movies/genre/28", 200)

    def test_favorites_endpoints(self):
        """Test favorites functionality"""
        print("\n" + "="*50)
        print("TESTING FAVORITES ENDPOINTS")
        print("="*50)
        
        # Test get favorites (empty initially)
        self.run_test("Get Favorites (Empty)", "GET", f"favorites/{self.test_user_id}", 200)
        
        # Test check favorite (should be false)
        success, response = self.run_test("Check Favorite (False)", "GET", f"favorites/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and not response.get('is_favorite'):
            print("   ✅ Correctly shows not favorite")
        
        # Test add favorite
        favorite_data = {
            "user_id": self.test_user_id,
            "movie_id": self.test_movie_id,
            "movie_data": {
                "id": self.test_movie_id,
                "title": "Fight Club",
                "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
                "vote_average": 8.4,
                "release_date": "1999-10-15",
                "overview": "A ticking-time-bomb insomniac..."
            }
        }
        self.run_test("Add Favorite", "POST", "favorites", 200, data=favorite_data)
        
        # Test check favorite (should be true now)
        success, response = self.run_test("Check Favorite (True)", "GET", f"favorites/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and response.get('is_favorite'):
            print("   ✅ Correctly shows as favorite")
        
        # Test get favorites (should have 1 item)
        success, response = self.run_test("Get Favorites (1 item)", "GET", f"favorites/{self.test_user_id}", 200)
        if success and len(response) == 1:
            print("   ✅ Correctly returns 1 favorite")
        
        # Test remove favorite
        self.run_test("Remove Favorite", "DELETE", f"favorites/{self.test_user_id}/{self.test_movie_id}", 200)
        
        # Test check favorite (should be false again)
        success, response = self.run_test("Check Favorite (False Again)", "GET", f"favorites/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and not response.get('is_favorite'):
            print("   ✅ Correctly shows not favorite after removal")

    def test_watchlist_endpoints(self):
        """Test watchlist functionality"""
        print("\n" + "="*50)
        print("TESTING WATCHLIST ENDPOINTS")
        print("="*50)
        
        # Test get watchlist (empty initially)
        self.run_test("Get Watchlist (Empty)", "GET", f"watchlist/{self.test_user_id}", 200)
        
        # Test check watchlist (should be false)
        success, response = self.run_test("Check Watchlist (False)", "GET", f"watchlist/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and not response.get('in_watchlist'):
            print("   ✅ Correctly shows not in watchlist")
        
        # Test add to watchlist
        watchlist_data = {
            "user_id": self.test_user_id,
            "movie_id": self.test_movie_id,
            "movie_data": {
                "id": self.test_movie_id,
                "title": "Fight Club",
                "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
                "vote_average": 8.4,
                "release_date": "1999-10-15",
                "overview": "A ticking-time-bomb insomniac..."
            }
        }
        self.run_test("Add to Watchlist", "POST", "watchlist", 200, data=watchlist_data)
        
        # Test check watchlist (should be true now)
        success, response = self.run_test("Check Watchlist (True)", "GET", f"watchlist/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and response.get('in_watchlist'):
            print("   ✅ Correctly shows in watchlist")
        
        # Test get watchlist (should have 1 item)
        success, response = self.run_test("Get Watchlist (1 item)", "GET", f"watchlist/{self.test_user_id}", 200)
        if success and len(response) == 1:
            print("   ✅ Correctly returns 1 watchlist item")
        
        # Test remove from watchlist
        self.run_test("Remove from Watchlist", "DELETE", f"watchlist/{self.test_user_id}/{self.test_movie_id}", 200)
        
        # Test check watchlist (should be false again)
        success, response = self.run_test("Check Watchlist (False Again)", "GET", f"watchlist/{self.test_user_id}/check/{self.test_movie_id}", 200)
        if success and not response.get('in_watchlist'):
            print("   ✅ Correctly shows not in watchlist after removal")

def main():
    print("🎬 CINEVIBE MOVIE API TESTING")
    print("="*60)
    
    tester = MovieAPITester()
    
    # Run all tests
    tester.test_tmdb_endpoints()
    tester.test_favorites_endpoints()
    tester.test_watchlist_endpoints()
    
    # Print final results
    print("\n" + "="*60)
    print("📊 FINAL TEST RESULTS")
    print("="*60)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("\n🎉 ALL TESTS PASSED! Backend is working correctly.")
        return 0
    else:
        print(f"\n⚠️  {tester.tests_run - tester.tests_passed} tests failed. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())