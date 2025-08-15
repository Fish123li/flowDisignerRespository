import "../styles/FlowManagement.css"
import React, { useState, useEffect } from 'react';


const FlowManagement=({onAddFlow})=> {
    // 模拟数据库流程数据
    const mockFlows = [
    {
        id: 1,
        name: '办公室用品申请流程',
        category: '申领类',
        createTime: '2023-06-15',
        status: 'active',
        lastUsed: '2023-07-28',
        description: '各处室办公用品申请审流程'
    },
    {
        id: 2,
        name: '设备报修审批流程',
        category: '报修类',
        createTime: '2023-05-22',
        status: 'active',
        lastUsed: '2023-07-29',
        description: '设备报修审批流程'
    },

    ];
    // 流程分类
    const flowCategories = [
    { id: 'all', name: '全部流程', count: 8 },
    { id: 'office_apply', name: '申领类', count: 5 },
    { id: 'device_repair', name: '报修类', count: 3 },
    ];
    //定义变量和函数
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('all');

    onAddFlow = () => {
        // 处理添加流程的逻辑

    }

    return (
        <div className='flow-management'>
            {/* 左侧导航栏 */}
            <div className="left-nav">
                <div className='nav-top'>
                    <div className="nav-title"><h3>信息化设备管理平台</h3></div>
                    <div className="nav-display">
                        <span class="hamburger-line top"></span>
                        <span class="hamburger-line middle"></span>
                        <span class="hamburger-line bottom"></span>
                    </div>
                </div>
                <div className="nav-list">
                    <ul className="category-list">
                        {flowCategories.map(category => (
                        <li key={category.id}>
                            <button
                            className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(category.id)}
                            >
                            <span className="category-name">{category.name}</span>
                            <span className="category-count">{category.count}</span>
                            </button>
                        </li>
                        ))}
                        <li>
                        <button className="category-item add-category">
                            <span className="category-name-add">添加分类</span>
                        </button>
                        </li>
                    </ul>
                </div>
                <div className="nav-user">这里是用户</div>
            </div>
            {/* 右侧内容区 */}
            <div className="right-content">
                <div className="flow-top">
                    <div className="flow-add">
                        <button id="flow-add-btn" onClick={onAddFlow}>
                            <i>+</i>
                            <span>创建新流程</span>
                        </button>
                    </div>
                    <div className="flow-search">
                        <input
                            placeholder="搜索流程"
                            value={searchTerm}
                            onChange={setSearchTerm}
                            className="flow-search-input"
                        />
                    </div>
                    <div className="flow-state-serarch">
                        <select
                            value={selectedStatus}
                            onChange={setSelectedStatus}
                            options={[
                                { value: 'all', label: '全部状态' },
                                { value: 'active', label: '启用' },
                                { value: 'inactive', label: '禁用' }
                            ]}
                            className="flow-state"
                            />
                    </div>
                    <div className="flow-export">
                        <button id="form-export-btn">导出</button>
                    </div>
                </div>
                <div className="flow-list">
                    <table className="flows-table">
                        <thead>
                        <tr>
                            <th className="table-header">流程名称</th>
                            <th className="table-header">分类</th>
                            <th className="table-header">创建时间</th>
                            <th className="table-header">状态</th>
                            <th className="table-header">最近使用</th>
                            <th className="table-header actions-header">操作</th>
                        </tr>
                        </thead>
                        <tbody>
                            
                        </tbody>
                    </table>
                </div>
                <div className="flow-footer"></div>
            </div>
            
                
        </div>
    )
}

export default FlowManagement