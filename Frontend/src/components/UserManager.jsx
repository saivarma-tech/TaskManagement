import React, { useEffect, useRef, useState } from 'react';
import './UserManager.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi, imgurl } from '../lib';

const UserManager = ({logout}) => {
    const [data, setData] = useState(null);
    const token = localStorage.getItem("token") || "";
    const [isProgress, setIsProgress] = useState("");
    const [activePage, setActivePage] = useState(0);
    const [showPopup, setShowPopup] = useState(false);
    const contentDiv = useRef();
    const fname = useRef();
    const [userData, setUserData] = useState(null);
    const [rolesData, setRolesData] = useState(null);
    const [teamsData, setTeamsData] = useState([]);
    const [errorData, setErrorData] = useState(null);

    function normalizeUser(user){
        return {
            ...user,
            role: Number(user?.role ?? 1),
            status: Number(user?.status ?? 1),
            teamid: user?.teamid === "" || user?.teamid == null ? null : Number(user.teamid)
        };
    }

    function getPageSize(){
        const height = contentDiv.current?.offsetHeight || 440;
        return Math.max(1, Math.floor((height - 40) / 40));
    }

    function loadUsers(page){
        const ps = getPageSize();
        setIsProgress(true);
        setActivePage(page - 1);
        callApi("GET", apibaseurl + "/authservice/getallusers/" + page + "/" + ps, null, null, loadData, token);
    }

    function loadData(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setData(res);
        setIsProgress(false);
    }

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();
            
        const ps = getPageSize();
        callApi("GET", apibaseurl + "/authservice/getallusers/1/" + ps, null, null, loadData, storedtoken);
    },[logout]);

    function handleInput(e){
        const {name, value} = e.target;
        const nextValue = ["role", "status", "teamid"].includes(name) && value !== "" ? Number(value) : value;
        setUserData({...userData, [name] : nextValue});
    }

    function addUser(){
        setIsProgress(true);
        setRolesData(null);
        setErrorData(null);
        const defaultTeamId = data?.teams?.[0]?.teamid ?? "";
        setUserData({
            id: "",
            fullname: "",
            phone: "",
            email: "",
            password: "",
            role: 1,
            status: 1,
            teamid: defaultTeamId === "" ? "" : Number(defaultTeamId)
        });
        setRolesData(data?.roles || []);
        setTeamsData(data?.teams || []);
        setShowPopup(true);
        setTimeout(() => {fname.current?.focus();}, 0);
        setIsProgress(false);
    }

    function editUser(id){
        setIsProgress(true);
        setRolesData(null);
        setErrorData(null);
        callApi("GET", apibaseurl + "/authservice/getuser/" + id, null, null, editUserHandler, token);
    }

    function editUserHandler(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setUserData(normalizeUser(res.user));
        setRolesData(data?.roles || []);
        setTeamsData(data?.teams || []);
        setShowPopup(true);
        setTimeout(() => {fname.current?.focus();}, 0);
        setIsProgress(false);
    }

    function deleteUser(id){
        const resp = confirm("Click OK to delete");
        if(!resp)
            return;

        setIsProgress(true);
        callApi("DELETE", apibaseurl + "/authservice/deleteuser/" + id, null, null, deleteUserHandler, token);
    }

    function deleteUserHandler(res){
        alert(res.message);
        setIsProgress(false);
        loadUsers(activePage + 1);
    }

    function validateData(){
        let errors = {};
        if(!userData?.fullname?.trim()) errors.fullname = true;
        if(!userData?.phone?.trim()) errors.phone = true;
        if(userData?.role === "") errors.role = true;
        if(!userData?.email?.trim()) errors.email = true;
        if(!userData?.password?.trim()) errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function saveUser(){
        if(validateData())
            return;

        setIsProgress(true);
        const payload = normalizeUser(userData);
        if(userData?.id === "")
            callApi("POST", apibaseurl + "/authservice/saveuser", payload, null, saveUserHandler, token);
        else
            callApi("PUT", apibaseurl + "/authservice/updateuser/" + userData?.id, payload, null, saveUserHandler, token);
    }

    function saveUserHandler(res){
        alert(res.message);
        setIsProgress(false);
        if(res.code !== 200)      
            return;

        setShowPopup(false);
        setUserData(null);
        loadUsers(activePage + 1);
    }

    return (
        <div className='umanager'>
            <div className='umanager-header'>
                <label>User Manager</label>
            </div>
            <div className='umanager-content' ref={contentDiv}>
                <table>
                    <thead>
                        <tr>
                            <th style={{'width':'50px'}}>S#</th>
                            <th style={{'width':'250px'}}>Full Name</th>
                            <th style={{'width':'150px'}}>Phone Number</th>
                            <th style={{'width':'250px'}}>Registered Email</th>
                            <th style={{'width':'160px'}}>Team</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>{(data?.users || []).map((user, index)=>(
                        <tr key={user.id}>
                            <td style={{'text-align':'center'}}>{((data.page - 1) * data.size) + (index + 1)}</td>
                            <td>{user.fullname}</td>
                            <td style={{'text-align':'center'}}>{user.phone}</td>
                            <td>{user.email}</td>
                            <td>{data?.teams?.find(team => Number(team.teamid) === Number(user.teamid))?.teamname || "Unassigned"}</td>
                            <td>
                                <img src={imgurl + "edit.png"} alt='' onClick={()=>editUser(user.id)} />
                                <img src={imgurl + "delete.png"} alt='' onClick={()=>deleteUser(user.id)} />
                            </td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
            <div className='umanager-footer'>
                <button onClick={()=>addUser()}>Add New</button>
                <div className='pages'>{
                    Array.from({ length: data?.totalpages || 0}, (_, index) => (
                        <label key={index} className={index == activePage? 'active': ''} onClick={()=>loadUsers(index + 1)}>
                            {index + 1}
                        </label>
                    ))
                }</div>
            </div>

            {showPopup && 
                <div className='overlay'>
                    <div className='popup'>
                        <span className='close' onClick={()=>setShowPopup(false)}>&times;</span>
                        <h3>{userData?.id == "" ? "New User" : "Update User"}</h3>
                        <label>Full Name*</label>
                        <input type='text' ref={fname} className={errorData?.fullname ? 'error' : ''} autoComplete='off' name='fullname' value={userData?.fullname} onChange={(e)=>handleInput(e)} />
                        <label>Phone Number*</label>
                        <input type='text' className={errorData?.phone ? 'error' : ''} autoComplete='off' name='phone' value={userData?.phone} onChange={(e)=>handleInput(e)} />
                        <label>Role*</label>
                        <select className={errorData?.role ? 'error' : ''} name='role' value={userData?.role} onChange={(e)=>handleInput(e)}>
                            {rolesData?.map((r)=>(
                                <option key={r.role} value={r.role}>{r.rolename}</option>
                            ))}
                        </select>
                        <label>Team</label>
                        <select name='teamid' value={userData?.teamid || ""} onChange={(e)=>handleInput(e)}>
                            <option value="">Select team</option>
                            {teamsData?.map((team)=>(
                                <option key={team.teamid} value={team.teamid}>{team.teamname}</option>
                            ))}
                        </select>
                        <label>Email*</label>
                        <input type='text' className={errorData?.email ? 'error' : ''} autoComplete='off' name='email' value={userData?.email} onChange={(e)=>handleInput(e)} />
                        <label>Password*</label>
                        <input type='password' className={errorData?.password ? 'error' : ''} autoComplete='off' name='password' value={userData?.password} onChange={(e)=>handleInput(e)} />
                        <button onClick={()=>saveUser()}>{userData?.id == "" ? "Save" : "Update"}</button>
                    </div>
                </div>
            }

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default UserManager;
