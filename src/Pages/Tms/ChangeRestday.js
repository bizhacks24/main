import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Calendar from 'react-calendar';
import axios from 'axios';
import { format, getDay, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, FormControlLabel, Checkbox } from '@mui/material';
import './CSS/Calendar.css';

import { fetchEmployees, allEmployees, doFetch, fetchStatus } from '../../features/hr/employeesSlice';
import { data, fetchChangeRestdayDefault, restdayDefault, fetchStatusDetails, addNewRecord} from '../../features/tms/changeRestdaysSlice';


const ChangeRestDayScheduler = ( {Data, isDiaglogOpen, setNewProfile} ) => {
    
    const dispatch = useDispatch();
    const fStatus = useSelector(fetchStatus);
    const List = useSelector(allEmployees);
    const hasFetched = useRef(false);

    const [selectedMonth, setSelectedMonth] = useState(new Date()); // Track selected month
    const [monthDates, setMonthDates] = useState([]); // Store all dates of the selected month


    // State for dialog visibility and default load
    const [open, setOpen] = useState(isDiaglogOpen);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedDates, setSelectedDates] = useState([]);
    const [loadDefault, setLoadDefault] = useState(false);

    useEffect(() => {
        if (!hasFetched.current) {
            if (fStatus !== 'Idle') {
                dispatch(doFetch('Idle'));
            } else {
                dispatch(fetchEmployees({ Status: 'Active', UserRecordLevelRights: {} }));
                hasFetched.current = true;
            }
        }
    }, [dispatch, fStatus]);

    const handleDateClick = (date) => {
        const formattedDate = format(date, 'yyyy-MM-dd');
        setSelectedDates((prevDates) =>
            prevDates.includes(formattedDate)
                ? prevDates.filter((d) => d !== formattedDate)
                : [...prevDates, formattedDate]
        );

        console.log(`selectedDates: ${selectedDates}`); // Alert the selected date    
    };

    const handleLoadDefaultChange = async (e) => {

        const checked = e.target.checked;
        setLoadDefault(checked);

        if (checked && selectedEmployee) {
            
            // axios.get(`/api-eportal/restdays/default/${selectedEmployee}`)
            //     .then(res => setSelectedDates(res.data.defaultRestDays || []))
            //     .catch(err => console.error('Error fetching default rest days:', err));
            const response =  await dispatch(fetchChangeRestdayDefault( { Profile: { EmployeeID: selectedEmployee }, UserRecordLevelRights: [], setfetchProgressValue: 0 } ) );
            if (response.error) {
                console.error('Error fetching default rest days:', response.error.message);
            } else {
                
                const {RestSun, RestMon, RestTue, RestWed, RestThu, RestFri, RestSat } = response.payload[0] 
                const daysOfWeek = [
                                        {key: 0, value: RestSun}, 
                                        {key: 1, value: RestMon}, 
                                        {key: 2, value: RestTue}, 
                                        {key: 3, value: RestWed}, 
                                        {key: 4, value: RestThu},
                                        {key: 5, value: RestFri},
                                        {key: 6, value: RestSat}
                                   ] ;
                
                // Filter monthDates to find rest days
                const defaultRestDays = monthDates.filter(monthDate => {
                    const dayIndex = getDay(monthDate); // Get the day index (0-6)
                    return daysOfWeek[dayIndex].value === 1; // Check if it's a rest day
                });

                setSelectedDates (defaultRestDays.map(date => format(date, 'yyyy-MM-dd'))); // Set selected dates to default rest days  

            }


        } else {
            setSelectedDates([]); // Clear selection when unchecked
        }

    };


    const handleSubmit = async () => {
        
        if (!selectedEmployee || selectedDates.length === 0) {
            alert('Please select an employee and at least one date.');
            return 0;
        }
       
        const response = await dispatch(addNewRecord({
                                EmployeeID: selectedEmployee,
                                Dates: selectedDates
        })) ; // Dispatch the action to add a new record    

        if (response.error) {
            console.error('Error saving rest days:', response.error.message);   
        } else {
            console.log('Rest days saved successfully!'); 
            alert ('Restday/s saved successfully!') ; // Alert the user 
        }                 
       
        return 1; // Return 1 to indicate success

    };
    

    // Ensure monthDates is updated immediately after rendering
    useEffect(() => {
        updateMonthDates(selectedMonth); // Update dates for initially rendered month
    }, []); // Empty dependency array ensures it runs only on initial render

    
    // Function to update month dates when a new month is selected
    const updateMonthDates = (activeStartDate) => {
        setSelectedMonth(activeStartDate);
        const allDates = eachDayOfInterval({
            start: startOfMonth(activeStartDate),
            end: endOfMonth(activeStartDate),
        });
        setMonthDates(allDates); // Store all dates in array
    };


    

    
    return (

        <div className="p-4 max-w-xl mx-auto bg-white rounded shadow">
            
            {/* Popup Dialog */}
            <Dialog open={open} 
                    onClose={
                              () => { setOpen(false); setNewProfile();
                                }
                            }
            >      
            
                <DialogTitle>Select Employee & Rest Days</DialogTitle>
            
                <DialogContent>
                    {/* Employee Selection */}
                    <div className="mb-4">
                        <select
                            id="employee-select"
                            className="ml-2 p-2 border rounded"
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                        >
                            <option value="">-- Select Employee --</option>
                            {List.map(emp => (
                                <option key={emp.EmployeeID} value={emp.EmployeeID}>
                                    {emp.Fullname}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Load Default Checkbox */}
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={loadDefault}
                                onChange={handleLoadDefaultChange}
                            />
                        }
                        label="Load Default Rest Day Schedule"
                    />

                    {/* Calendar for Selecting Rest Days */}
                    <div className="mb-4">
                        <p className="block font-semibold mb-1">Mark Rest Days:</p>
                        
                        {/* <Calendar
                                onActiveStartDateChange={({ activeStartDate }) => {
                                            setSelectedMonth(activeStartDate); // Keep this as requested
                                            updateMonthDates(activeStartDate); // Also update month dates
                                        }}
                                value={selectedMonth} // Set the value to the selected month        
                                onClickDay={(date) => {
                                    if (isSameMonth(date, selectedMonth)) { // Now based on selected month
                                        handleDateClick(date);
                                    }
                                }}
                                tileContent={({ date }) => {
                                    const formattedDate = format(date, 'yyyy-MM-dd');
                                    const isOutsideMonth = !isSameMonth(date, selectedMonth); // Check based on selected month

                                    return (
                                        <div className="text-center">
                                            <input
                                                type="checkbox"
                                                checked={selectedDates.includes(formattedDate)}
                                                readOnly
                                                disabled={isOutsideMonth}
                                                aria-label={`Select date ${formattedDate}`}
                                                className={isOutsideMonth ? "blurred-date" : ""}
                                            />
                                        </div>
                                    );
                                }}
                                tileDisabled={({ date }) => !isSameMonth(date, selectedMonth)} // Now disables based on selected month
                            /> */}
                            <Calendar
                                    onActiveStartDateChange={({ activeStartDate }) => {
                                        setSelectedMonth(activeStartDate); // Keep this as requested
                                        updateMonthDates(activeStartDate); // Also update month dates
                                    }}
                                    onClickDay={(date) => {
                                        if (isSameMonth(date, selectedMonth)) {
                                            handleDateClick(date);
                                        }
                                    }}
                                    tileContent={({ date }) => {
                                        const formattedDate = format(date, 'yyyy-MM-dd');
                                        const isOutsideMonth = !isSameMonth(date, selectedMonth);

                                        return (
                                            <div className="text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedDates.includes(formattedDate)}
                                                    readOnly
                                                    disabled={isOutsideMonth}
                                                    aria-label={`Select date ${formattedDate}`}
                                                    className={isOutsideMonth ? "blurred-date" : ""}
                                                />
                                            </div>
                                        );
                                    }}
                                    tileDisabled={({ date }) => !isSameMonth(date, selectedMonth)}
                            />


                    </div>

                </DialogContent>

                {/* Dialog Actions */}
                <DialogActions>
                    <Button onClick={() => { setOpen(false); setNewProfile() ; } } 
                            color="secondary">
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} color="primary">
                        Save
                    </Button>
                </DialogActions>

            </Dialog>

        </div>

    );

};


export default ChangeRestDayScheduler;

