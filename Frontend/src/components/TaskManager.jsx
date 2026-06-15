import React, { useEffect, useRef, useState } from 'react';
import './TaskManager.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi, imgurl } from '../lib';

const TEAM_OPTIONS = ["Backend", "Frontend", "UI/UX", "QA", "DevOps", "Database"];
const STATUS_TEXT = ["Assigned", "In-Progress", "Completed"];
const STATUS_KEYS = ["assigned", "inprogress", "completed"];

const TaskManager = ({logout}) => {
    const contentDiv = useRef();
    const tsktitle = useRef();
    const vs = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [data, setData] = useState(null);
    const token = localStorage.getItem("token") || "";
    const [activePage, setActivePage] = useState(0);
    const [showPopup, setShowPopup] = useState(false);
    const [taskData, setTaskData] = useState(null);
    const [errorData, setErrorData] = useState(null);
    const [viewMode, setViewMode] = useState("list");
    const [teamViewData, setTeamViewData] = useState([]);
    const [activityLogs, setActivityLogs] = useState([]);
    const [teams, setTeams] = useState([]);

    const [showDropdown, setShowDropdown] = useState(false);
    const [options, setOptions] = useState([]);
    const [searchvalue, setSearchValue] = useState("");
    const [highlightIndex, setHighlightIndex] = useState(-1);

    const [vectorSearch, setVectorSearch] = useState("");

    function loadTeams(res){
        if(res?.code === 200)
            setTeams(res.teams || []);
    }

    function defaultTeam(){
        if(teams.length > 0)
            return {teamid: teams[0].teamid, team: teams[0].teamname};
        return {teamid: 0, team: TEAM_OPTIONS[0]};
    }

    function loadTasks(page){
        const ps = Math.floor((contentDiv.current.offsetHeight - 40) / 40);
        setIsProgress(true);
        setActivePage(page - 1);
        callApi("GET", apibaseurl + "/taskservice/getalltasks/" + page + "/" + ps, null, null, loadData, token);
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

        const ps = Math.floor((contentDiv.current.offsetHeight - 40) / 40);
        callApi("GET", apibaseurl + "/taskservice/getalltasks/1/" + ps, null, null, loadData, storedtoken);
        callApi("GET", apibaseurl + "/authservice/activeteams", null, null, loadTeams, storedtoken);
    },[logout]);

    function addTask(){
        setIsProgress(true);
        setErrorData(null);
        const teamInfo = defaultTeam();
        setTaskData({
            id: "",
            title: "",
            description: "",
            createdby: 0,
            assignedto: "",
            teamid: teamInfo.teamid,
            team: teamInfo.team,
            priority: 0,
            deadline: "",
            status: 0,
        });
        setSearchValue("");
        setOptions([]);
        setShowPopup(true);
        setTimeout(() => {tsktitle.current?.focus();}, 0);
        setIsProgress(false);
    }

    function handleInput(e){
        const {name, value} = e.target;
        const nextValue = ["assignedto", "priority", "status"].includes(name) && value !== "" ? Number(value) : value;
        setTaskData({...taskData, [name] : nextValue});
    }

    function handleTeamInput(e){
        const team = teams.find(team => String(team.teamid) === e.target.value);
        if(team)
            setTaskData({...taskData, teamid: team.teamid, team: team.teamname});
        else
            setTaskData({...taskData, teamid: 0, team: e.target.value});
    }

    function searchUser(e){
        const {value} = e.target;
        setSearchValue(value);
        setTaskData({...taskData, assignedto: ""});

        const query = value.trim();
        if(query.length < 2){
            setOptions([]);
            setShowDropdown(false);
            return;
        }

        callApi("GET", apibaseurl + "/authservice/searchuser/" + encodeURIComponent(query), null, null, searchUserResponse, token);
    }

    function searchUserResponse(res){
        const users = res?.users || [];
        setHighlightIndex(-1);
        setOptions(users);
        setShowDropdown(users.length > 0);
    }

    function selectUser(user){
        setSearchValue(user.fullname + " (" + user.email + ")");
        setTaskData({...taskData, assignedto: Number(user.id)});
        setShowDropdown(false);
    }

    function completeSearchUser(){
        setShowDropdown(false);
        if(options.length === 0)
            return;

        const index = highlightIndex >= 0 ? highlightIndex : 0;
        const user = options[index];

        setSearchValue(user.fullname + " (" + user.email + ")");
        setTaskData({...taskData, assignedto: Number(user.id)});
    }

    function handleKeyDown(e) {
        if (!showDropdown || options.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightIndex(highlightIndex => highlightIndex < options.length - 1 ? highlightIndex + 1 : 0);
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightIndex(highlightIndex => highlightIndex > 0 ? highlightIndex - 1 : options.length - 1);
        }

        if (e.key === "Enter") {
            e.preventDefault();
            if (highlightIndex >= 0) 
                selectUser(options[highlightIndex]);
        }
    }

    function validateData(){
        let errors = {};
        if(taskData?.title === "") errors.title = true;
        if(taskData?.description === "") errors.description = true;
        if(!taskData?.assignedto || taskData?.assignedto === "") errors.assignedto = true;
        if(!taskData?.team || taskData?.team === "") errors.team = true;
        if(taskData?.priority === "") errors.priority = true;
        if(taskData?.deadline === "") errors.deadline = true;
        if(taskData?.status === "") errors.status = true;
        setErrorData(errors);
        if(errors.assignedto) alert("Please select a valid user from the dropdown for 'Assigned To'");
        return Object.keys(errors).length > 0;
    }

    function saveTask(){
        if(validateData())
            return;

        setIsProgress(true);
        const payload = {
            title: taskData.title,
            description: taskData.description,
            createdby: Number(taskData.createdby || 0),
            assignedto: Number(taskData.assignedto),
            team: taskData.team,
            priority: Number(taskData.priority),
            deadline: taskData.deadline,
            status: Number(taskData.status)
        };
        if(taskData?.id === "")
            callApi("POST", apibaseurl + "/taskservice/createtask", payload, null, saveTaskHandler, token);
        else
            callApi("PUT", apibaseurl + "/taskservice/updatetask/" + taskData?._id, payload, null, saveTaskHandler, token);
    }

    function saveTaskHandler(res){
        if(!res || res.code === undefined){
            alert("Server error: No response received");
        } else {
            alert(res.message || "Operation completed");
        }
        setIsProgress(false);
        if(!res || res.code !== 200)      
            return;

        setShowPopup(false);
        setTaskData(null);
        if(res.task && taskData?.assignedto && taskData?.teamid)
            callApi("POST", apibaseurl + "/authservice/saveassignment", {
                taskid: res.task._id,
                userid: Number(taskData.assignedto),
                teamid: Number(taskData.teamid)
            }, null, ()=>{}, token);
        loadTasks(activePage + 1);
    }

    function changeView(mode){
        setViewMode(mode);
        if(mode === "team" || mode === "status"){
            setIsProgress(true);
            callApi("GET", apibaseurl + "/taskservice/teamview", null, null, teamViewHandler, token);
        }
        if(mode === "activity"){
            setIsProgress(true);
            callApi("GET", apibaseurl + "/taskservice/activitylogs", null, null, activityLogHandler, token);
        }
    }

    function teamViewHandler(res){
        if(res.code !== 200)
            alert(res.message);
        else
            setTeamViewData(res.teams || []);
        setIsProgress(false);
    }

    function activityLogHandler(res){
        if(res.code !== 200)
            alert(res.message);
        else
            setActivityLogs(res.logs || []);
        setIsProgress(false);
    }

    function vSearch(){
        const query = vectorSearch.trim();
        if(query.length === 0)
            loadTasks(1);
        else{
            setViewMode("list");
            setIsProgress(true);
            callApi("GET", apibaseurl + "/taskservice/vectorsearch/" + encodeURIComponent(query), null, null, loadData, token);
        }
    }

    function renderTaskRows(tasks, includeTeam = true){
        return tasks?.map((task, index)=>(
            <tr key={task._id}>
                <td style={{'text-align':'center'}}>{data?.page && tasks === data?.tasks ? ((data.page - 1) * data.size) + (index + 1) : (index + 1)}</td>
                <td>{task.title}</td>
                <td>{task.description}</td>
                {includeTeam && <td style={{'text-align':'center'}}>{task.team || "Unassigned"}</td>}
                <td style={{'text-align':'center'}}>#{task.assignedto}</td>
                <td style={{'text-align':'center', 'color': task.priority == 0 ? 'var(--primary-color)' : 'var(--red)'}}>{task.priority == 0 ? 'Normal' : 'High'}</td>
                <td style={{'text-align':'center'}}>{task.deadline}</td>
                <td style={{'text-align':'center', 'color': task.status == 0 ? 'var(--text-dark)' : task.status == 1 ? 'var(--maroon)' : 'var(--secondary-color)'}}>{STATUS_TEXT[task.status] || 'Assigned'}</td>
                <td>
                    <img src={imgurl + "edit.png"} alt='' onClick={()=>editTask(task._id)} />
                    <img src={imgurl + "delete.png"} alt='' onClick={()=>deleteTask(task._id)} />
                </td>
            </tr>
        ));
    }

    function editTask(id){
        setIsProgress(true);
        setErrorData(null);
        callApi("GET", apibaseurl + "/taskservice/gettask/" + id, null, null, editTaskHandler, token);
    }

    function editTaskHandler(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        const matchedTeam = teams.find(team => team.teamname === res.task?.team);
        setTaskData({...res.task, teamid: matchedTeam?.teamid || res.task?.teamid || 0, team: res.task?.team || defaultTeam().team});
        const assignedto = res.task?.assignedto;
        callApi("GET", apibaseurl + "/authservice/getuser/" + assignedto, null, null, loadSearchUser, token);
        
    }

    function loadSearchUser(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setSearchValue(res.user?.fullname + " (" + res.user?.email + ")");
        setOptions([]);
        setShowPopup(true);
        setTimeout(() => {tsktitle.current?.focus();}, 0);
        setIsProgress(false);
    }

    function deleteTask(id){
        const resp = confirm("Click OK to delete");
        if(!resp)
            return;

        setIsProgress(true);
        callApi("DELETE", apibaseurl + "/taskservice/deletetask/" + id, null, null, deleteTaskHandler, token);
    }

    function deleteTaskHandler(res){
        alert(res.message);
        setIsProgress(false);
        setShowPopup(false);
        loadTasks(activePage + 1);
    }

    return (
        <div className='tmanager'>
            <div className='tmanager-header'>
                <label>Task Manager</label>
                <div className='view-tabs'>
                    <button className={viewMode === "list" ? "active" : ""} onClick={()=>changeView("list")}>List</button>
                    <button className={viewMode === "team" ? "active" : ""} onClick={()=>changeView("team")}>Team View</button>
                    <button className={viewMode === "status" ? "active" : ""} onClick={()=>changeView("status")}>Status View</button>
                    <button className={viewMode === "activity" ? "active" : ""} onClick={()=>changeView("activity")}>Activity</button>
                </div>
                <div>
                    <label>Vector Search</label>
                    <input type='text' ref={vs} autoComplete='off' name='vectorSearch' value={vectorSearch} onChange={(e)=>setVectorSearch(e.target.value)} onKeyDown={(e)=>{if(e.key === "Enter") vSearch();}} />
                    <button onClick={()=>vSearch()}>Search</button>
                </div>
            </div>
            <div className='tmanager-content' ref={contentDiv}>
                {viewMode === "list" && 
                <table>
                    <thead>
                        <tr>
                            <th style={{'width':'50px'}}>S#</th>
                            <th style={{'width':'200px'}}>Title</th>
                            <th style={{'width':'250px'}}>Description</th>
                            <th style={{'width':'120px'}}>Team</th>
                            <th style={{'width':'100px'}}>Owner</th>
                            <th style={{'width':'100px'}}>Priority</th>
                            <th style={{'width':'100px'}}>Deadline</th>
                            <th style={{'width':'100px'}}>Status</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>{renderTaskRows(data?.tasks)}</tbody>
                </table>
                }

                {viewMode === "team" &&
                    <div className='team-view'>
                        {teamViewData.map((team)=>(
                            <section key={team.team} className='team-section'>
                                <header>
                                    <strong>{team.team}</strong>
                                    <span>{team.total} tasks</span>
                                </header>
                                <div className='status-columns'>
                                    {STATUS_KEYS.map((key, index)=>(
                                        <article key={key}>
                                            <h4>{STATUS_TEXT[index]}</h4>
                                            {(team[key] || []).map(task=>(
                                                <div className='task-card' key={task._id}>
                                                    <b>{task.title}</b>
                                                    <span>{task.description}</span>
                                                    <small>Owner #{task.assignedto} | Due {task.deadline}</small>
                                                </div>
                                            ))}
                                        </article>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                }

                {viewMode === "status" &&
                    <div className='status-view'>
                        {STATUS_KEYS.map((key, index)=>(
                            <section key={key}>
                                <h3>{STATUS_TEXT[index]}</h3>
                                {teamViewData.flatMap(team => team[key] || []).map(task=>(
                                    <div className='task-card' key={task._id}>
                                        <b>{task.title}</b>
                                        <span>{task.team} team | Owner #{task.assignedto}</span>
                                        <small>{task.description}</small>
                                    </div>
                                ))}
                            </section>
                        ))}
                    </div>
                }

                {viewMode === "activity" &&
                    <div className='activity-view'>
                        {activityLogs.map((log)=>(
                            <article key={log._id}>
                                <strong>{log.action}</strong>
                                <span>{log.snapshot?.title || "Task"} | {log.team} team | Owner #{log.assignedto}</span>
                                <small>{new Date(log.createdat).toLocaleString()}</small>
                            </article>
                        ))}
                    </div>
                }
            </div>
            <div className='tmanager-footer'>
                <button onClick={()=>addTask()}>Add New</button>
                <div className='pages'>{
                    Array.from({ length: data?.totalpages}, (_, index) => (
                        <label key={index} className={index == activePage? 'active': ''} onClick={()=>loadTasks(index + 1)}>
                            {index + 1}
                        </label>
                    ))
                }</div>
            </div>

            {showPopup && 
                <div className='overlay'>
                    <div className='popup'>
                        <span className='close' onClick={()=>setShowPopup(false)}>&times;</span>
                        <h3>{taskData?.id == "" ? "New Task" : "Update Task"}</h3>
                        <label>Task Title*</label>
                        <input type='text' ref={tsktitle} className={errorData?.title ? 'error' : ''} autoComplete='off' name='title' value={taskData?.title} onChange={(e)=>handleInput(e)} />
                        <label>Description*</label>
                        <textarea rows="2" className={errorData?.description ? 'error' : ''} name='description' value={taskData?.description} onChange={(e)=>handleInput(e)}></textarea>
                        <label>Assigned To*</label>
                        <div className="dropdown">
                            <input type="text" autoComplete="off" className={errorData?.assignedto ? 'error' : ''} name='assignedto' value={searchvalue} onChange={(e)=>searchUser(e)}  onBlur={(e)=>completeSearchUser(e)} onKeyDown={(e)=>handleKeyDown(e)} />
                            {showDropdown && 
                                <ul>
                                    {options.map((item, index) => (
                                        <li key={item.id} className={highlightIndex === index ? "active" : ""} onMouseDown={() => selectUser(item)}>{item.fullname} ({item.email})</li>
                                    ))}
                                </ul>
                            }
                        </div>
                        <label>Team*</label>
                        <select className={errorData?.team ? 'error' : ''} name='team' value={taskData?.teamid || taskData?.team} onChange={(e)=>handleTeamInput(e)}>
                            {teams.length > 0 ? teams.map(team => <option key={team.teamid} value={team.teamid}>{team.teamname}</option>) : TEAM_OPTIONS.map(team => <option key={team} value={team}>{team}</option>)}
                        </select>
                        <label>Priority*</label>
                        <select className={errorData?.priority ? 'error' : ''} name='priority' value={taskData?.priority} onChange={(e)=>handleInput(e)}>
                            <option value={0}>Normal</option>
                            <option value={1}>High</option>
                        </select>
                        <label>Deadline (mm/dd/yyyy)*</label>
                        <input type='date' style={{"height": "33px"}} className={errorData?.deadline ? 'error' : ''} autoComplete='off' name='deadline' value={taskData?.deadline} onChange={(e)=>handleInput(e)} />
                        <label>Task Status*</label>
                        <select className={errorData?.status ? 'error' : ''} name='status' value={taskData?.status} onChange={(e)=>handleInput(e)}>
                            <option value={0}>Assigned</option>
                            <option value={1}>In-Progress</option>
                            <option value={2}>Completed</option>
                        </select>
                        <button onClick={()=>saveTask()}>{taskData?.id == "" ? "Save" : "Update"}</button>
                    </div>
                </div>
            }

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default TaskManager;
