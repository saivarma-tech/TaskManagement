import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import Profile from './Profile';
import UserManager from './UserManager';
import TaskManager from './TaskManager';

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeComponent, setActiveComponent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(0);

    function loadRBAC(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(res.menulist);
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    function loadModule(mid){
        setIsProgress(true);
        setActiveMenu(mid);
        const component = {
            3: <TaskManager logout={logout} />,
            4: <UserManager logout={logout} />,
            5: <Profile logout={logout} />
        };
        setActiveComponent(component[mid]);
        setIsProgress(false);
    }

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(!storedtoken)
            logout();
        else{
            callApi("GET", apibaseurl + "/authservice/rbac", null, null, loadRBAC, storedtoken);
        }
    }, []);

    return (
        <div className='home'>
            <div className='home-header'>
                <div className='home-brand'>
                    <span></span>
                    TaskFlow
                </div>
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <div className='menu-glow'></div>
                    <ul>
                        {menuList.map((m)=>(
                            <li key={m.mid} className={activeMenu==m.mid? 'active': ''} onClick={()=>loadModule(m.mid)}><img src={imgurl + m.icon} alt='' />{m.menu}</li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    <div className='workspace-aura'></div>
                    {activeComponent || (
                        <div className='home-dashboard'>
                            <section className='dashboard-hero'>
                                <div>
                                    <p>Live workspace</p>
                                    <h1>Choose a module and start moving work.</h1>
                                    <span>Manage tasks, users, and your profile inside a colorful black control panel.</span>
                                </div>
                                <div className='hero-rings'>
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </section>
                            <section className='dashboard-cards'>
                                <article>
                                    <b>{menuList.length || 0}</b>
                                    <span>Available modules</span>
                                </article>
                                <article>
                                    <b>AI</b>
                                    <span>Vector task search ready</span>
                                </article>
                                <article>
                                    <b>24/7</b>
                                    <span>MicroHub activity view</span>
                                </article>
                            </section>
                        </div>
                    )}
                </div>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
