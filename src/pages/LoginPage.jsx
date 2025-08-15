
import { useNavigate } from 'react-router-dom';
import '../styles/LoginPage.css'
import { useState } from 'react';


function LoginPage(){
    const navigate = useNavigate();
    const [account, setAccount] = useState('');
    const [password, setPassword] = useState('');
    const loginClick = () => {
        
    // 跳转到目标路径（可添加状态或参数）
        navigate('/home', { 
            state: {
              userInput: account  
            }
        });
    };
    return(
        <div class="body">
            <div class="login_page">
                <div class="login_name">青岛市信息化设备管理平台</div>
                <div class="login_form">
                    <div class="login_account">
                        <input type="text" placeholder='请输入账号' value={account} onChange={e => setAccount(e.target.value)}/>
                    </div>
                    <div class="login_password">
                        <input type="password" placeholder="请输入密码" value={password} onChange={e => setPassword(e.target.value)}/>
                    </div>
                    <div class="login_button">
                        <button onClick={loginClick}>
                            登录
                        </button>
                    </div>
                    <div class="login_other">
                        <div class="login_register">
                            <a href="/register">注册</a>
                        </div>   
                        <div class="login_forget">
                            <a href="/forget">忘记密码? </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    
    )

}
export default LoginPage