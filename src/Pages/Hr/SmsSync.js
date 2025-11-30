import React, {useState, useEffect, useMemo, useRef, forwardRef, useImperativeHandle} from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector,shallowEqual } from 'react-redux'; 
import "../../css/SmsSync.css";


import { data as dataProfile, SmsSyncData, doFetch, doProfileFetch, fetchSmsSyncProfile, fetchProfStatus, fetchStatus, editRecord  } from '../../features/sms/smsSyncSlice';



const SmsSync = React.memo(() => {
  
    
    const dispatch = useDispatch();  
    const navigate = useNavigate();

    const curData = useSelector(SmsSyncData, shallowEqual) 
    const [Profile, setProfile] = useState({...dataProfile});

    const [isOpen, setIsOpen] = useState(true);
    const [scheduleTimes, setScheduleTimes] = useState({ inbox: Profile?.SyncInboxTime || "", outbox: Profile?.SyncOutboxTime || "", dbase: Profile?.SyncDbaseTime || "" });
    const [frequencies, setFrequencies] = useState({ inbox: Profile?.SyncInboxFreq || "daily", outbox: Profile?.SyncOutboxFreq || "daily", dbase: Profile?.SyncDbaseFreq || "daily" });
    
    
    
    useEffect ( () => {
    
                const handleEsc  = (evt) => {
                        if (evt.key === 'Escape') {
                            goBack()
                        }
                        
                }
                
            
                document.addEventListener('keyup', handleEsc);
                
                
                return () => {
                    document.removeEventListener('keyup', handleEsc);
                    // document.removeEventListener('keydown', handleEnterButton);
                };
    
        }, [])


    const openPopup = () => {
        setIsOpen(true);
    };

    const closePopup = () => {
        setIsOpen(false);
    };

    const goBack = () => {
    
        if (window.history.length > 1) {
             navigate(-1);
        } else {
             navigate('/home');
        }
    };

    

    
    console.log("scheduleTimes:",scheduleTimes)
    console.log ("Profile: ", Profile) 

    let fetchProfStat = useSelector(fetchProfStatus, shallowEqual);    
    
    useEffect(() => {
        
        dispatch(doProfileFetch("Idle"));
        
        return () => {
            // Cleanup logic if necessar`y
            if (fetchProfStat !== 'Idle') {
                dispatch(doProfileFetch("Idle"));
            }
        };
    }, [])    
    
    useMemo(() => {
        
        const fetchProfile = async () => {
          //  alert (`fetchProfStat 1: ${fetchProfStat}`)
            try {
                await dispatch(fetchSmsSyncProfile(""));
            } catch (error) {
                console.error("Error fetching profile:", error);
            }
        };
    
        if (fetchProfStat === "Idle") {
            fetchProfile(); // Fetch only when status is 'idle'
        }
    

        if (fetchProfStat === "Succeeded" && curData ) {
            
            setProfile(curData); // Set only when Profile is available

            setFrequencies((prev) => ({
                    ...prev,
                    inbox: curData.SyncInboxFreq,
                    outbox: curData.SyncOutboxFreq,
                    dbase: curData.SyncDbaseFreq,
                }));
        
                setScheduleTimes((prev) => ({
                    ...prev,
                    inbox: curData.SyncInboxTime,
                    outbox: curData.SyncOutboxTime,
                    dbase: curData.SyncDbaseTime,
                }));
        }

    }, [fetchProfStat, dispatch]); // [fetchProfStat, dispatch]); 



    
    const handleProfileSchedule = (type) => {

        // alert(`type: ${type}`)
        
        if (type !== "inbox" && type !== "outbox" && type !== "dbase") {return 0} ;
        
        const CheckBox = document.getElementById(`checkbox-${type}`);
        const CheckBoxStats = document.getElementById(`checkbox-${type}Stats`);
    
        const time = scheduleTimes[type];
        const freq = frequencies[type];
        const isApply = CheckBox?.checked || false;
        const isApplyStats = CheckBoxStats?.checked || false;
    
        // setProfile((prev) => ({
        //     ...prev,
        //     ...(type === "inbox"
        //         ? { SyncInboxTime: time, SyncInboxFreq: freq, IsSyncInbox: isApply }
        //         : type === "outbox"
        //            ? { SyncOutboxTime: time, SyncOutboxFreq: freq, IsSyncOutbox: isApply }
        //            : { SyncDbaseTime: time, SyncDbaseFreq: freq, IsSyncDBase: isApply }),
        // }));

        const capitalizedType = type.charAt(0).toUpperCase() + type.slice(1) 
       
        setProfile((prev) => ({
            ...prev,
            [`Sync${capitalizedType}Time`]: time,
            [`Sync${capitalizedType}Freq`]: freq,
            [`IsSync${capitalizedType}`]: isApply,
            [`IsSync${capitalizedType}Stats`]: isApplyStats,
        }));

    };

    
    // Use useEffect to execute handleProfileSchedule after scheduleTimes updates
    useEffect(() => {
        console.log(`Object.keys(scheduleTimes)`, Object.keys(scheduleTimes))
        Object.keys(scheduleTimes).forEach((type) => {

           //  alert (`nice 1`)
            const scheduleTime = scheduleTimes[type];
            const storedTime = Profile[`Sync${type.charAt(0).toUpperCase() + type.slice(1)}Time`];
            const frequency = frequencies[type];
            const storedFrequency = Profile[`Sync${type.charAt(0).toUpperCase() + type.slice(1)}Freq`];
            const checkbox = document.getElementById(`checkbox-${type}`)?.checked || false;
            const checkboxStats = document.getElementById(`checkbox-${type}Stats`)?.checked || false;
            
            if (scheduleTime !== storedTime || frequency !== storedFrequency || checkbox !== Profile[`IsSync${type.charAt(0).toUpperCase() + type.slice(1)}`] || checkboxStats !== Profile[`IsSync${type.charAt(0).toUpperCase() + type.slice(1)}Stats`] ) {
               // alert (`type: ${type} `)
                handleProfileSchedule(type);
            }
        });
   }, [scheduleTimes, frequencies]);


    
    const renderTimeInput = (type) => {
        
        const freq = frequencies[type];
        
        if (freq === "minutes") {
            
            return (
                <select
                    id={`scheduleTime-${type}`}
                    value={scheduleTimes[type]}
                    onChange={ (e) => {  
                                        setScheduleTimes({ ...scheduleTimes, [type]: e.target.value });                
                                    } 
                           
                    }
                >
                {   Array.from({ length: 60 }, (_, i) => i + 1).map((val) => (
                    <option key={val} value={val}>
                        {val} { val===1? 'Minute': 'Minutes'} 
                    </option>
                ))
                }
                </select>
            );

        } else if (freq === "hours") {
        
            return (
                <select
                    id={`scheduleTime-${type}`}
                    value={scheduleTimes[type]}
                    onChange={ (e) => {
                                        setScheduleTimes({ ...scheduleTimes, [type]: e.target.value });
                                    } 
                    }
                >
                {Array.from({ length: 24 }, (_, i) => i + 1).map((val) => (
                    <option key={val} value={val}>
                    {val} { val===1? 'Hour': 'Hours'} 
                    </option>
                ))} 
                </select>
            );

        } else {
        
            return (
                    <input
                        type="time"
                        id={`scheduleTime-${type}`}
                        value={scheduleTimes[type]}
                        onChange={ (e) => {
                                            setScheduleTimes({ ...scheduleTimes, [type]: e.target.value });
                                        } 
                        }
                    />
            );
        }

    };


    
    function OnSaveRecord () {
         
          dispatch ( editRecord (Profile) ) 
          alert ('Save Completed!') 
               
    }




    return (
    
        <div>
        
           { 
          
            isOpen && (

                <div className="popup-overlay">

                    <div className="popup-content">
                        
                        <h4>Auto-Sync SMS/DBase</h4>
                        
                        {
                        
                            ["inbox", "outbox", "dbase"].map((type) => (
                            
                                <form key={type} className={`${type}-form`}>
                                    
                                    <h5>  
                                          { type !=='dbase'? type.charAt(0).toUpperCase() + type.slice(1): 'Database' } 
                                          { (type ==='inbox' || type ==='outbox') && ' / Dashboard' }   
                                    </h5>
                                    
                                    
                                    <div className="form-group" style={{ paddingTop: '10px' }}>
                                        <label htmlFor={`scheduleTime-${type}`} className="small-label">Select Time:</label>
                                        {renderTimeInput(type)}
                                    </div>
                                    
                                    <div className="form-group">
                                        
                                        <label htmlFor={`frequency-${type}`} className="small-label">Frequency:</label>
                                        
                                        <select
                                            id={`frequency-${type}`}
                                            value={frequencies[type]}
                                            onChange={(e) => {
                                                             setFrequencies({ ...frequencies, [type]: e.target.value })
                                                             handleProfileSchedule(e, type);
                                                      }
                                                }
                                        >
                                            <option value="minutes">Minutes</option>
                                            <option value="hours">Hours</option>
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    
                                    </div>
                                    
                                    <div className="form-group">
                                        <label className="small-label" style={{ marginRight: '10px' }}>
                                            Is Apply to:
                                        </label>

                                        <input
                                            type="checkbox"
                                            id={`checkbox-${type}`}
                                            checked ={Profile[`IsSync${type.charAt(0).toUpperCase() + type.slice(1)}`]}
                                            onChange={() => handleProfileSchedule(type)}
                                            className="schedule-checkbox"
                                            style={{ marginLeft: (type ==='inbox' || type ==='outbox') ? '30px': '5px' }} 
                                        />
                                        
                                        <label htmlFor={`checkbox-${type}`} className="checkbox-label small-label">
                                            {`${type.charAt(0).toUpperCase() + type.slice(1)}`}
                                        </label>

                                        { 
                                            (type ==='inbox' || type ==='outbox') ?  
                                                <>
                                                    <input
                                                        type="checkbox"
                                                        id={`checkbox-${type}Stats`}
                                                        checked ={Profile[`IsSync${type.charAt(0).toUpperCase() + type.slice(1)}Stats`]}
                                                        onChange={() => handleProfileSchedule(type)}
                                                        className="schedule-checkbox"
                                                        style={{ marginLeft: '5px' }} 
                                                    />
                                                    
                                                    <label htmlFor={`checkbox-${type}-dashboard`} className="checkbox-label small-label">
                                                        { (type ==='inbox' || type ==='outbox') && 'Dashboard' }  
                                                    </label>
                                                </>

                                            : null
                                         
                                        }

                                    </div>

                                </form>
                            ))
                        }
                        
                        <div className="save-actions" style={{ paddingTop: '10px' }}>
                            <button
                                type="button"
                                onClick={ OnSaveRecord }
                                className="apply-button"
                            >
                                Save
                            </button>
                            <button onClick={goBack} className="close-button">
                                Close
                            </button>
                        
                        </div>

                    </div>

                </div>
            )}
        
        </div>

  );
});

export default SmsSync;
