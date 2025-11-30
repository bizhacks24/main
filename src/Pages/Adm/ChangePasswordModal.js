import React, { useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import "./CSS/ChangePassword.css"; // External CSS

import { authenticateUser } from '../../features/users/authsSlice';
import { checkPasswordExistStatus, changePassword } from '../../features/users/usersSlice';



function ChangePasswordModal({ isOpen, onClose }) {
    
    const dispatch = useDispatch();

    const [username, setUsername] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [status, setStatus] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const newPwdRef = useRef(null);

    const handleSubmit = async (e) => {
        
        e.preventDefault();
        setStatus('');

        if (newPassword !== confirmPassword) {
            setStatus("New password and confirm password don't match.");
            return;
        }

        try {
                // const response = await fetch('/api/change-password', {
                //     method: 'POST',
                //     headers: { 'Content-Type': 'application/json' },
                //     body: JSON.stringify({
                //     username,
                //     currentPassword,
                //     newPassword
                //     }),
                // });
                
                // Dispatch the authentication action
                const response = await dispatch(
                    authenticateUser({Username: username, Password: currentPassword, isValidate: false })
                ).unwrap(); // Unwraps the result or throws if rejected

               
                if (response.isValidate && response.message === 'Access granted!') {
                   
                    const resValidatePwd = await dispatch(
                          checkPasswordExistStatus( {userName: username, password: newPassword, isValidate: false} )
                    ).unwrap(); // Unwraps the result or throws if rejected

                    if (resValidatePwd.existPassword) {
                        setStatus('Password already used before. Please choose another.');
                        newPwdRef.current?.focus();
                        return;
                    }

                    // If password is unique, proceed to update
                    const result = await dispatch(
                        changePassword( {USRCode: response.USRCode, Username: username, Password: newPassword, isValidate: true} )
                    ).unwrap(); // Unwraps the result or throws if rejected
                    
                    if (result.status === 'Success') {
                        setStatus('Password updated successfully!');
                        setUsername('');
                        setCurrentPassword('');
                        setNewPassword('');
                        setConfirmPassword('');
                        onClose();
                    } else {
                        setStatus(result.message || 'Password update failed.');
                    }
                   


                } else if (response.status === 'Fa') {
                    setStatus('Password already used before. Please choose another.');
                    newPwdRef.current?.focus();
                } else {
                    setStatus(response.message || 'Password update failed.');
                }

        } catch (error) {
                setStatus('Server error. Please try again.');
        }

    };

    if (!isOpen) return null;

    return (
        
        <div className="modal-overlay">
        
            <div className="modal-window">
                
                <h3>Change Password</h3>

                <form onSubmit={handleSubmit}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>

                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Current Password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />
                        <input
                            ref={newPwdRef}
                            type={showPassword ? "text" : "password"}
                            placeholder="New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirm New Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                        
                        
                       <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}> 
                            <input
                                type="checkbox"
                                checked={showPassword}
                                onChange={() => setShowPassword(!showPassword)}
                                style={{
                                width: '16px',
                                height: '16px',
                                margin: 0,
                                transform: 'translateY(1px)' // try -1px or 2px depending on font
                                }}
                            />
                            <span style={{ fontSize: '14px', lineHeight: '1.2' }}>Show password</span>
                        </div>     





                        <div className="modal-actions">
                            <button type="submit">Update</button>
                            <button type="button" onClick={onClose}>Cancel</button>
                        </div>
                    
                        {status && <p className="modal-status">{status}</p>}
                    
                    </div>

                </form>
        
            </div>
        
        </div>
    );
}

export default ChangePasswordModal;