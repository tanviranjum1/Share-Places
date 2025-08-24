//third party librarty imporrts
import React from 'react';

//own file imports/
import './UsersList.css';
import UserItem from './UserItem';
import Card from '../../shared/UIElements/Card';

const UsersList = (props) => {
  if (props.items.length === 0) {
    return (
      <div className='center'>
        <Card className="card--glass card--padded">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>No users found.</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
            Be the first to join our community and start sharing amazing places!
          </p>
        </Card>
      </div>
    );
  }
  return (
    <div className="container">
      <div className="users-grid">
        {props.items.map((user) => (
          // places will contain the num of places the user created.
          <UserItem
            key={user.id}
            id={user.id}
            image={user.image}
            name={user.name}
            placeCount={user.places.length}
          />
        ))}
      </div>
    </div>
  );
};

export default UsersList;
