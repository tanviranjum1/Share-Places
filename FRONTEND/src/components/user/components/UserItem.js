import React from 'react';
import './UserItem.css';
import { Link } from 'react-router-dom';
import Avatar from '../../shared/UIElements/Avatar';
import { assetUrl } from '../../shared/util/api-config';
import Card from '../../shared/UIElements/Card';

const UserItem = (props) => {
  return (
    <div className='user-item'>
      <Card className='user-item__content'>
        <Link to={`/${props.id}/places`}>
          <div className='user-item__image'>
            <Avatar
              image={assetUrl(props.image)}
              alt={props.name}
            />
            <div className='user-item__overlay'>
              <span className='user-item__view-text'>View Places</span>
            </div>
          </div>
          <div className='user-item__info'>
            <h2>{props.name}</h2>
            <div className='user-item__stats'>
              <span className='user-item__place-count'>
                <span role="img" aria-label="pin">📍</span> {props.placeCount} {props.placeCount === 1 ? 'Place' : 'Places'}
              </span>
            </div>
          </div>
        </Link>
      </Card>
    </div>
  );
};

export default UserItem;
