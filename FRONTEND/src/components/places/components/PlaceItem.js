import React, { useState, useContext } from 'react';
import Card from '../../shared/UIElements/Card';
import Button from '../../shared/FormElements/Button';
import './PlaceItem.css';
import Modal from '../../shared/UIElements/Modal';
import Map from '../../shared/UIElements/Map';
import { AuthContext } from '../../shared/context/auth-context';
import { useHttpClient } from '../../shared/hooks/http-hook';
import ErrorModal from '../../shared/UIElements/ErrorModal';
import LoadingSpinner from '../../shared/UIElements/LoadingSpinner';
import { API_URL, assetUrl } from '../../shared/util/api-config';

const PlaceItem = (props) => {
  const auth = useContext(AuthContext);
  // now have access to auth context in place item.

  const { isLoading, error, sendRequest, clearError } = useHttpClient();

  const [showMap, setShowMap] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  const openMapHandler = () => setShowMap(true);
  // executed when we click the backdrop.
  const closeMapHandler = () => setShowMap(false);

  const showDeleteWarningHandler = () => {
    setShowConfirmModal(true);
  };

  const cancelDeleteHandler = () => {
    setShowConfirmModal(false);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const getImageSrc = () => {
    if (imageError) {
      // Return a default place image
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjMTA5ODgxIi8+CjxjaXJjbGUgY3g9IjIwMCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0xMDAgMjAwQzEwMCAxNzguOTU0MyAxMTguOTU0MyAxNjAgMTQwIDE2MEgyNjBDMjgxLjA0NTcgMTYwIDMwMCAxNzguOTU0MyAzMDAgMjAwVjI0MEgxMDBWMjAwWiIgZmlsbD0id2hpdGUiLz4KPHN2ZyB4PSIxMDAiIHk9IjEwMCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxMDAiIHZpZXdCb3g9IjAgMCAyMDAgMTAwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTAgMjBDMTAgMTMuNDMxNSAxMy40MzE1IDEwIDIwIDEwSDE4MEMxODYuNTY5IDEwIDE5MCAxMy40MzE1IDE5MCAyMFY4MEgxMFYyMFoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yMCAzMEgxODBWNTBIMjBWMzBaIiBmaWxsPSIjMTA5ODgxIi8+Cjwvc3ZnPgo8L3N2Zz4K';
    }
    return assetUrl(props.image);
  };

  const confirmDeleteHandler = async () => {
    setShowConfirmModal(false);
    // console.log('Deleting...');

    // null for no body.
    try {
      await sendRequest(
        API_URL + `/places/${props.id}`,
        'DELETE',
        null,
        {
          Authorization: 'Bearer ' + auth.token,
        }
      );

      // to tweak loaded places once we delete the place.
      console.log('place deleted');
      props.onDelete(props.id);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <React.Fragment>
      <ErrorModal error={error} onClear={clearError} />
      <Modal
        show={showMap}
        onCancel={closeMapHandler}
        header={props.address}
        contentClass='place-item__modal-content'
        footerClass='place-item__modal-actions'
        footer={<Button onClick={closeMapHandler}>CLOSE</Button>}
      >
        <div className='map-container'>
          <Map center={props.coordinates} zoom={16} />
        </div>
      </Modal>

      <Modal
        show={showConfirmModal}
        onCancel={cancelDeleteHandler}
        header='Are you sure?'
        footerClass='place-item__model-actions'
        footer={
          <React.Fragment>
            <Button inverse onClick={cancelDeleteHandler}>
              CANCEL
            </Button>
            <Button danger onClick={confirmDeleteHandler}>
              DELETE
            </Button>
          </React.Fragment>
        }
      >
        <p>
          {' '}
          Do you want to proceed and delete this place? Please note that it
          can't be undone thereafter.
        </p>
      </Modal>

      <li className='place-item'>
        <Card className='place-item__content'>
          {isLoading && <LoadingSpinner asOverlay />}
          <div className='place-item__image'>
            <div className='place-item__location-badge'>
              <span role="img" aria-label="pin">📍</span> {props.address.split(',')[0]}
            </div>
            <img
              src={getImageSrc()}
              alt={props.title}
              onError={handleImageError}
            />
          </div>
          <div className='place-item__info'>
            <h2>{props.title}</h2>
            <h3>{props.address}</h3>
            <p>{props.description}</p>
          </div>
          <div className='place-item__actions'>
            {/* add inverse prop to make it look better */}
            <Button inverse onClick={openMapHandler}>
              <span role="img" aria-label="map">🗺️</span> VIEW ON MAP
            </Button>
            {/* to to redirect user to a page that allows to edit. */}
            {auth.userId === props.creatorId && (
              <Button to={`/places/${props.id}`}>
                <span role="img" aria-label="pencil">✏️</span> EDIT
              </Button>
            )}
            {auth.userId === props.creatorId && (
              <Button danger onClick={showDeleteWarningHandler}>
                <span role="img" aria-label="trash">🗑️</span> DELETE
              </Button>
            )}
          </div>
        </Card>
      </li>
    </React.Fragment>
  );
};

export default PlaceItem;
