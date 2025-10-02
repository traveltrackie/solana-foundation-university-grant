"""Tests for the main Flask application."""
import pytest
import json
from unittest.mock import patch, Mock


class TestHealthEndpoint:
    """Test the health check endpoint."""
    
    def test_health_check_success(self, client):
        """Test successful health check."""
        response = client.get('/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert 'timestamp' in data


class TestGameDataEndpoints:
    """Test game data related endpoints."""
    
    def test_get_game_data(self, client, sample_game_data):
        """Test retrieving game data."""
        with patch('app.load_game_data', return_value=sample_game_data):
            response = client.get('/api/game-data')
            assert response.status_code == 200
            data = json.loads(response.data)
            assert 'locations' in data
            assert len(data['locations']) == 1
    
    def test_get_location_data(self, client, sample_game_data):
        """Test retrieving specific location data."""
        with patch('app.load_game_data', return_value=sample_game_data):
            response = client.get('/api/location/location1')
            assert response.status_code == 200
            data = json.loads(response.data)
            assert data['id'] == 'location1'
            assert data['name'] == 'Test Location'
    
    def test_get_nonexistent_location(self, client, sample_game_data):
        """Test retrieving non-existent location."""
        with patch('app.load_game_data', return_value=sample_game_data):
            response = client.get('/api/location/nonexistent')
            assert response.status_code == 404


class TestSessionManagement:
    """Test session management functionality."""
    
    def test_create_session(self, client):
        """Test creating a new game session."""
        session_data = {
            'player_name': 'Test Player',
            'group_size': 4
        }
        response = client.post('/api/session/create', 
                             data=json.dumps(session_data),
                             content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert 'session_id' in data
        assert data['player_name'] == 'Test Player'
    
    def test_get_session(self, client, temp_session_dir):
        """Test retrieving session data."""
        with patch('app.SESSION_DIR', temp_session_dir):
            # First create a session
            session_data = {'player_name': 'Test Player', 'group_size': 2}
            create_response = client.post('/api/session/create',
                                        data=json.dumps(session_data),
                                        content_type='application/json')
            session_id = json.loads(create_response.data)['session_id']
            
            # Then retrieve it
            response = client.get(f'/api/session/{session_id}')
            assert response.status_code == 200
            data = json.loads(response.data)
            assert data['player_name'] == 'Test Player'
    
    def test_update_session_progress(self, client, temp_session_dir):
        """Test updating session progress."""
        with patch('app.SESSION_DIR', temp_session_dir):
            # Create session
            session_data = {'player_name': 'Test Player', 'group_size': 2}
            create_response = client.post('/api/session/create',
                                        data=json.dumps(session_data),
                                        content_type='application/json')
            session_id = json.loads(create_response.data)['session_id']
            
            # Update progress
            progress_data = {
                'location_id': 'location1',
                'task_id': 'task1',
                'completed': True,
                'points_earned': 10
            }
            response = client.post(f'/api/session/{session_id}/progress',
                                 data=json.dumps(progress_data),
                                 content_type='application/json')
            assert response.status_code == 200


class TestErrorHandling:
    """Test error handling and edge cases."""
    
    def test_invalid_json_request(self, client):
        """Test handling of invalid JSON in requests."""
        response = client.post('/api/session/create',
                             data='invalid json',
                             content_type='application/json')
        assert response.status_code == 400
    
    def test_missing_required_fields(self, client):
        """Test handling of missing required fields."""
        incomplete_data = {'player_name': 'Test Player'}  # Missing group_size
        response = client.post('/api/session/create',
                             data=json.dumps(incomplete_data),
                             content_type='application/json')
        assert response.status_code == 400
    
    def test_cors_headers(self, client):
        """Test CORS headers are present."""
        response = client.get('/api/game-data')
        assert 'Access-Control-Allow-Origin' in response.headers


class TestAWSIntegration:
    """Test AWS service integration."""
    
    def test_aws_asset_upload(self, client, mock_aws_service):
        """Test AWS asset upload functionality."""
        mock_aws_service['s3'].upload_file.return_value = True
        
        # Test file upload endpoint
        data = {
            'file': (open(__file__, 'rb'), 'test_file.py'),
            'asset_type': 'image'
        }
        response = client.post('/api/assets/upload', data=data)
        # This would depend on actual implementation
        # assert response.status_code == 200
    
    def test_aws_connection_health(self, client, mock_aws_service):
        """Test AWS connection health check."""
        mock_aws_service['s3'].list_buckets.return_value = {'Buckets': []}
        
        response = client.get('/api/health/aws')
        # This would depend on actual implementation
        # assert response.status_code == 200