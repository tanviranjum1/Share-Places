import React, { useRef, useState, useEffect } from 'react';

import './ImageUpload.css';
import Button from './Button';

const ImageUpload = (props) => {
  const [file, setFile] = useState();
  const [previewUrl, setPreviewUrl] = useState();
  const [isValid, setIsValid] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const filePickerRef = useRef();

  // File size limits (in bytes)
  const MAX_FILE_SIZE = 500 * 1024; // 500KB to match backend

  useEffect(() => {
    if (!file) {
      return;
    }
    const fileReader = new FileReader();
    fileReader.onload = () => {
      setPreviewUrl(fileReader.result);
    };
    fileReader.readAsDataURL(file);
  }, [file]);

  const validateFile = (file) => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `File size must be less than ${MAX_FILE_SIZE / 1024}KB. Current size: ${(file.size / 1024).toFixed(1)}KB`
      };
    }

    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      return {
        isValid: false,
        error: 'Please select a valid image file (JPG, JPEG, or PNG)'
      };
    }

    return { isValid: true, error: '' };
  };

  const pickedHandler = (event) => {
    let pickedFile;
    let fileIsValid = isValid;

    if (event.target.files && event.target.files.length === 1) {
      pickedFile = event.target.files[0];
      
      // Validate the file
      const validation = validateFile(pickedFile);
      
      if (validation.isValid) {
        setFile(pickedFile);
        setIsValid(true);
        setErrorMessage('');
        fileIsValid = true;
      } else {
        setFile(null);
        setIsValid(false);
        setErrorMessage(validation.error);
        fileIsValid = false;
      }
    } else {
      setFile(null);
      setIsValid(false);
      setErrorMessage('Please select exactly one image file');
      fileIsValid = false;
    }
    
    props.onInput(props.id, pickedFile, fileIsValid);
  };

  const pickImageHandler = () => {
    filePickerRef.current.click();
  };

  return (
    <div className='form-control'>
      <input
        id={props.id}
        ref={filePickerRef}
        style={{ display: 'none' }}
        type='file'
        accept='.jpg, .png, .jpeg'
        onChange={pickedHandler}
      />
      <div className={`image-upload ${props.center && 'center'}`}>
        <div className='image-upload__preview'>
          {previewUrl && <img src={previewUrl} alt='Preview' />}
          {!previewUrl && <p>Please pick an image.</p>}
        </div>
        <Button type='button' onClick={pickImageHandler}>
          PICK IMAGE
        </Button>
        {errorMessage && (
          <p className='image-upload__error'>{errorMessage}</p>
        )}
        {!isValid && !errorMessage && <p>{props.errorText}</p>}
        <p className='image-upload__info'>
          Maximum file size: {MAX_FILE_SIZE / 1024}KB | Supported: JPG, PNG
        </p>
      </div>
    </div>
  );
};

export default ImageUpload;
