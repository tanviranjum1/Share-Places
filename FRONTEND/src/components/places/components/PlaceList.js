import React from 'react';
import './PlaceList.css';
import Card from '../../shared/UIElements/Card';
import PlaceItem from './PlaceItem';
import Button from '../../shared/FormElements/Button';

const PlaceList = (props) => {
  if (props.items.length === 0) {
    return (
      <div className='place-list center'>
        <Card className="card--glass card--padded">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>No places found. Maybe create one?</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)', marginBottom: '2rem' }}>
            Start sharing your favorite places with the community!
          </p>
          <Button to='/places/new' className="button--big">
            <span role="img" aria-label="sparkles">🌟</span> Share Place
          </Button>
        </Card>
      </div>
    );
  }

  // forwARD ON DELETE PLACE FROM uSERPLACES TO PLACEITEM.
  return (
    <div className="container">
      <div className="places-grid">
        {props.items.map((place) => (
          <PlaceItem
            key={place.id}
            id={place.id}
            image={place.image}
            title={place.title}
            description={place.description}
            address={place.address}
            creatorId={place.creator}
            coordinates={place.location}
            onDelete={props.onDeletePlace}
          />
        ))}
      </div>
    </div>
  );
};

export default PlaceList;
