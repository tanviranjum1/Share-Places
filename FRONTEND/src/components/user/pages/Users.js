import React, { useEffect, useState } from 'react';
import UsersList from '../components/UsersList';
import ErrorModal from '../../shared/UIElements/ErrorModal';
import LoadingSpinner from '../../shared/UIElements/LoadingSpinner';
import { useHttpClient } from '../../shared/hooks/http-hook';
import { API_URL } from '../../shared/util/api-config';

const Users = () => {
  const { isLoading, error, sendRequest, clearError } = useHttpClient();
  const [loadedUsers, setLoadedUsers] = useState();

  // useEffect allows to run some code when certain dependency change. empty array runs only once.
  // useeffect doesn't want a function which returns promise. so can't specify async,.
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const responseData = await sendRequest(
          API_URL + '/users'
        );

        setLoadedUsers(responseData.users);
      } catch (err) {}
    };
    fetchUsers();
  }, [sendRequest]);

  // error passed in is the error state we are managing. onclear points at errorHandler.
  return (
    <React.Fragment>
      <ErrorModal error={error} onClear={clearError} />
      
      {/* Modern Header */}
      <div className="container">
        <div className="text-center mb-4">
          <h1 className="text-gradient" style={{ 
            fontSize: '3rem', 
            fontWeight: '800', 
            marginBottom: '1rem',
            fontFamily: 'Poppins, sans-serif'
          }}>
            <><span role='img' aria-label='globe'>&#127757;</span> Explore Places</>
          </h1>
          <p style={{ 
            fontSize: '1.2rem', 
            color: 'rgba(255, 255, 255, 0.9)',
            maxWidth: '600px',
            margin: '0 auto',
            lineHeight: '1.6'
          }}>
            Discover amazing places shared by our community of travelers and explorers
          </p>
        </div>
      </div>

      {isLoading && (
        <div className='center'>
          <LoadingSpinner />
        </div>
      )}
      {!isLoading && loadedUsers && <UsersList items={loadedUsers} />}
    </React.Fragment>
  );
};

export default Users;
