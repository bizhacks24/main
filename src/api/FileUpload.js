import React, {useState} from 'react';
import Axios from 'axios';


function FileUpload() {
   
   const [File, setFile] = useState();
   
   const handleFile = (e) => {
         setFile(e.target.files[0])
   }

   
   
   
   const handleUpload = () => {

         const formData = new FormData();
         formData.append('File', File);

         Axios.post('/api-uprising/upload', formData)
              .then  (res =>  {
                  if (res === "Success") {
                      console.log ("Succeeded")
                  } else {
                      console.log ("Failed")
                  }
              })
              .Catch (err => console.log (err));
   }

}