import React, { useEffect, useState } from 'react';
import './Profile.css';
import { apibaseurl, callApi, imgurl } from '../lib';

const Profile = ({logout}) => {
    const [data, setData] = useState(null);

    function loadData(res){
        setData(res);
    }

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();
            
        callApi("GET", apibaseurl + "/authservice/profile", null, null, loadData, storedtoken);
        
    },[logout]);
    
    if(!data) return ("");

    if(data.code !== 200) return (
        <div className='profile'>
            <div className='container'>
                <div className='details'>
                    <div className='grid'>
                        <span>Error</span>
                        <span>{data.message || "Unable to load profile"}</span>
                    </div>
                </div>
            </div>
        </div>
    );

    const profileUser = Array.isArray(data.user) ? data.user[0] : data.user;
    const profileRole = Array.isArray(data.user) ? data.user[1] : null;

    return (
        <div className='profile'>
            <div className='container'>
                <div className='info'>
                    <img src={imgurl + "user.png"} alt='' />
                    <div className='info-data'>
                        <label>{profileUser?.fullname}</label>
                        <span>{profileRole?.rolename || "User"}</span>
                    </div>
                </div>
                <div className='details'>
                    <div className='grid'>
                        <span>Name</span>
                        <span>{profileUser?.fullname}</span>
                    </div>
                    <div className='grid'>
                        <span>Phone Number</span>
                        <span>{profileUser?.phone}</span>
                    </div>
                    <div className='grid'>
                        <span>Email</span>
                        <span>{profileUser?.email}</span>
                    </div>
                    <div className='grid'>
                        <span>Role</span>
                        <span>{profileRole?.rolename || "User"}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
