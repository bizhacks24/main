// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Axios from 'axios';


export const fetchSignatories =  createAsyncThunk("signatory/getAll",  async () => {
      
      let response = [];

      try {
            response = await Axios.get(`/api-eportal/signatories`)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.log (`error ${error}`)
      }

      return response;

 });


const initialState = {
      List:         [],
      Profile:      {
                       ID:             '',
                       Fullname:       '',
                       Position:       '',
                       Role:           '',
                    },
      fetchStatus:  'Idle'   // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' 
};


const signatoriesSlice = createSlice (
      {
            name: 'signatories',
            initialState,  
            reducers:  {

            },
            
            extraReducers: (builder) => {
                  builder
                  .addCase(fetchSignatories.pending, (state, action) => {
                        state = {...state, fetchStatus: 'Idle',  List: [] };    
                        return state;       
                  })
                  .addCase(fetchSignatories.fulfilled, (state, action) => {
                       // alert('fetchSignatories  ==> Promise has been fulfilled !!!')  
                        state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                     //   console.log(`fetchSignatories ==> status state ${JSON.stringify(state)} `) 
                        return state;       
                  })
                  .addCase(fetchSignatories.rejected, (state, action) => {
                        state = {...state, fetchStatus: 'Rejected',  List: [] };    
                        return state;       
                  })
            }      
                  
      }
)


export const  allSignatories   =  (state) => state.signatories.List;
export const  signatoryData  =  (state) => state.signatories.Profile;
export const  fetchStatus    =  (state) => state.signatories.fetchStatus;

export default signatoriesSlice.reducer;


 



