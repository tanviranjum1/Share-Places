// fetches and renders all the places that belong to that user.
// first work with dummy data.
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PlaceList from '../components/PlaceList';
import { useHttpClient } from '../../shared/hooks/http-hook';
import ErrorModal from '../../shared/UIElements/ErrorModal';
import LoadingSpinner from '../../shared/UIElements/LoadingSpinner';

const UserPlaces = () => {
  const [loadedPlaces, setLoadedPlaces] = useState();
  const [userName, setUserName] = useState('');
  const { isLoading, error, sendRequest, clearError } = useHttpClient();

  // useParams is executed as a function and gives accesss to the parameters. the dynamic segments taht react router is aware of.
  const userId = useParams().userId;

  // executes when renders but not when rerenders. sendRequest wrapped in useCallback
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        const responseData = await sendRequest(
          process.env.REACT_APP_BACKEND_URL + `/places/user/${userId}`
        );
        setLoadedPlaces(responseData.places);
        
        // Get user name from the first place if available
        if (responseData.places && responseData.places.length > 0) {
          // Fetch user details to get the name
          try {
            const userResponse = await sendRequest(
              process.env.REACT_APP_BACKEND_URL + `/users/${userId}`
            );
            setUserName(userResponse.user.name);
          } catch (err) {
            setUserName('User');
          }
        }
      } catch (err) {}
    };
    fetchPlaces();
  }, [sendRequest, userId]);

  // updating loading places after delete of a place.
  const placeDeleteHandler = (deletedPlaceId) => {
    // keep the onces not deleted.
    setLoadedPlaces((prevPlaces) =>
      prevPlaces.filter((place) => place.id !== deletedPlaceId)
    );
  };

  return (
    <React.Fragment>
      <ErrorModal error={error} onClear={clearError} />
      
      {/* Modern Header */}
      <div className="container">
        <div className="text-center mb-4">
          <h1 className="text-gradient" style={{ 
            fontSize: '2.5rem', 
            fontWeight: '800', 
            marginBottom: '1rem',
            fontFamily: 'Poppins, sans-serif'
          }}>
            📍 {userName}'s Places
          </h1>
          <p style={{ 
            fontSize: '1.1rem', 
            color: 'rgba(255, 255, 255, 0.9)',
            maxWidth: '500px',
            margin: '0 auto',
            lineHeight: '1.6'
          }}>
            {loadedPlaces && loadedPlaces.length > 0 
              ? `Discover ${loadedPlaces.length} amazing place${loadedPlaces.length === 1 ? '' : 's'} shared by ${userName}`
              : 'No places shared yet'
            }
          </p>
        </div>
      </div>

      {isLoading && (
        <div className='center'>
          <LoadingSpinner />
        </div>
      )}
      {!isLoading && loadedPlaces && (
        <PlaceList items={loadedPlaces} onDeletePlace={placeDeleteHandler} />
      )}
    </React.Fragment>
  );
};

export default UserPlaces;
