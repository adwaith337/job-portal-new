import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => {
    if (fullScreen) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light bg-opacity-75 position-fixed top-0 start-0 w-100" style={{ zIndex: 1050 }}>
                <Spinner animation="border" variant="primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                {message && <p className="mt-3 text-muted fw-medium">{message}</p>}
            </div>
        );
    }

    return (
        <div className="d-flex justify-content-center p-4">
            <Spinner animation="border" variant="primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </Spinner>
        </div>
    );
};

export default LoadingSpinner;
