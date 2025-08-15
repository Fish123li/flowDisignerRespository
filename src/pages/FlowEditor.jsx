import React, { useRef,useState, useEffect } from 'react';
import "../styles/FlowEditor.css"
import  "../static/preview.png"
import { 
  FaFont, FaAlignLeft, FaHashtag, FaCalendar, FaListUl, 
  FaCircle, FaCheckSquare, FaUpload, FaMinus, FaListAlt,
  FaEye, FaSave, FaTrash, FaPlus, FaTimes, FaHandPointer,
  FaCloudUploadAlt, FaWpforms
} from 'react-icons/fa';

const FlowEditor = ({flowId}) => {
    //模拟数据
    const mockFlowData={
        id:1,
        name:'申领审批流程',
        key:'applyFlow',
        category:'申领类',
        description:'用于员工申领审批的流程',
        version: '1.2',
        status:'active',
        formFields:[
            {
            id: 'field1',
            type: 'text',
            label: '申请人',
            key: 'applicant',
            placeholder: '请输入申请人姓名',
            required: true,
            defaultValue: ''
            },
        ]
    };
    
    
    const [activeTab, setActiveTab] = useState('basic');
    const [flowData, setFlowData] = useState(null);

    // 编辑器选项卡
    const editorTabs = [
    { id: 'basic', icon: 'fa-cog', name: '基本设置' },
    { id: 'form', icon: 'fa-wpforms', name: '表单设计' },
    { id: 'flow', icon: 'fa-sitemap', name: '流程设计' },
    { id: 'permission', icon: 'fa-users', name: '权限设置' }
    ];
    // 初始化流程数据
    useEffect(() => {
        // 实际应用中这里会根据flowId从API获取数据
        if (flowId) {
        // 编辑已有流程
        setFlowData(mockFlowData);

        } else {
        // 创建新流程
        setFlowData({
            id: null,
            name: '',
            key: '',
            category: '审批流程',
            description: '',
            version: '1.0',
            status: 'active',

            
        }); 
        }},
        [flowId]);

    //处理发布流程
    const handlePublish = () => {
        
    }
    //处理流程数据变更
    const handleFlowDataChange = (field, value) =>{
        if(!flowData) return;

        setFlowData(prev=>({
            ...prev,

            [field]: value
        }));
    };
    // 表单设计逻辑
    // 表单组件定义，包含短文本组件
    const formComponents = [
        { id: 'text', icon: <FaFont />, name: '单行文本' },
        { id: 'shorttext', icon: <FaFont style={{ fontSize: '0.5rem' }} />, name: '短文本' },
        { id: 'textarea', icon: <FaAlignLeft />, name: '多行文本' },
        { id: 'number', icon: <FaHashtag />, name: '数字' },
        { id: 'date', icon: <FaCalendar />, name: '日期' },
        { id: 'select', icon: <FaListUl />, name: '下拉选择' },
        { id: 'radio', icon: <FaCircle />, name: '单选框组' },
        { id: 'checkbox', icon: <FaCheckSquare />, name: '复选框组' },
        { id: 'upload', icon: <FaUpload />, name: '文件上传' },
        { id: 'divider', icon: <FaMinus />, name: '分割线' },
        { id: 'goodslist', icon: <FaListAlt />, name: '申请项' }
    ];

    // 状态管理
    const [fields, setFields] = useState([]);
    const [selectedFieldId, setSelectedFieldId] = useState(null);
    const [formTitle, setFormTitle] = useState('点击编辑表单标题');
    const [formDescription, setFormDescription] = useState('点击编辑表单描述');
    const [previewMode, setPreviewMode] = useState(false);
    const [lastAddedShortText, setLastAddedShortText] = useState(null);
    const fieldIdCounter = useRef(1);

    // 添加表单字段
    const addFormField = (type) => {
        const fieldId = `field-${fieldIdCounter.current++}`;
        
        // 基础字段配置
        const newField = {
        id: fieldId,
        type,
        label: getDefaultLabel(type),
        required: false,
        options: type === 'select' || type === 'radio' || type === 'checkbox' 
            ? ['选项1', '选项2', '选项3'] 
            : []
        };

        // 处理短文本的特殊布局：两个短文本在一行
        if (type === 'shorttext') {
        if (lastAddedShortText && !lastAddedShortText.paired) {
            // 添加到上一个短文本所在的行
            setFields(prev => prev.map(field => 
            field.id === lastAddedShortText.id 
                ? { ...field, paired: true } 
                : field
            ));
        } else {
            // 标记为未配对的短文本
            newField.paired = false;
            setLastAddedShortText(newField);
        }
        } else {
        // 非短文本清除最后一个短文本标记
        setLastAddedShortText(null);
        }

        setFields(prev => [...prev, newField]);
        setSelectedFieldId(fieldId);
    };

    // 获取默认标签
    const getDefaultLabel = (type) => {
        const component = formComponents.find(c => c.id === type);
        return component ? component.name : '字段';
    };

    // 选中字段
    const selectField = (fieldId) => {
        setSelectedFieldId(fieldId);
    };

    // 删除字段
    const deleteField = (fieldId) => {
        if (window.confirm('确定要删除这个字段吗？')) {
        const fieldToDelete = fields.find(f => f.id === fieldId);
        
        // 处理短文本删除逻辑
        if (fieldToDelete?.type === 'shorttext' && !fieldToDelete.paired) {
            setLastAddedShortText(null);
        }
        
        if (fieldToDelete?.type === 'shorttext' && fieldToDelete.paired) {
            const pairedField = fields.find(f => f.type === 'shorttext' && f.paired);
            if (pairedField) {
            setFields(prev => prev.map(f => 
                f.id === pairedField.id ? { ...f, paired: false } : f
            ));
            setLastAddedShortText(pairedField);
            }
        }
        
        setFields(prev => prev.filter(f => f.id !== fieldId));
        setSelectedFieldId(null);
        }
    };

    // 更新字段属性
    const updateFieldProperty = (fieldId, property, value) => {
        setFields(prev => prev.map(field => 
        field.id === fieldId ? { ...field, [property]: value } : field
        ));
    };

    // 添加选项
    const addOption = (fieldId) => {
        setFields(prev => prev.map(field => {
        if (field.id === fieldId) {
            const newOption = `选项${field.options.length + 1}`;
            return { ...field, options: [...field.options, newOption] };
        }
        return field;
        }));
    };

    // 删除选项
    const deleteOption = (fieldId, index) => {
        setFields(prev => prev.map(field => {
        if (field.id === fieldId) {
            const newOptions = [...field.options];
            newOptions.splice(index, 1);
            return { ...field, options: newOptions };
        }
        return field;
        }));
    };

    // 更新选项
    const updateOption = (fieldId, index, value) => {
        setFields(prev => prev.map(field => {
        if (field.id === fieldId) {
            const newOptions = [...field.options];
            newOptions[index] = value;
            return { ...field, options: newOptions };
        }
        return field;
        }));
    };

    // 保存表单
    const saveForm = () => {
        const formData = {
        title: formTitle,
        description: formDescription,
        fields: fields
        };
        
        console.log('保存的表单数据:', formData);
        alert('表单已成功保存！');
    };

    // 渲染字段
    const renderField = (field) => {
        const isSelected = selectedFieldId === field.id;
        const commonFieldClasses = `form-field form-field-hover ${isSelected ? 'border-primary bg-primary/5' : 'border-gray-200'}`;
        // 短文本特殊样式：宽度40%
        const fieldClasses = field.type === 'shorttext' 
        ? `${commonFieldClasses} w-half sm:w-[calc(40%-8px)]` 
        : commonFieldClasses;

        switch (field.type) {
        // 短文本组件实现
        case 'shorttext':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                    <div 
                        className="field-label mr-1 text-sigle-line auto-resize"  // 添加小的右侧margin
                        contentEditable
                        onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                        suppressContentEditableWarning
                    >
                        {field.label}
                    </div>
                    <span className={`text-danger required-mark auto-resize pos-left ml-1 ${field.required ? '' : 'hidden'}`}>*</span>
                    {/* 使用ml-1代替默认可能存在的较大间距 */}
                </div>
                <input 
                type="text" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                placeholder={`请输入${field.label}`}
                disabled={previewMode}
                />
            </div>
            );

        // 单行文本组件
        case 'text':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center ">
                    <div 
                        className="field-label   text-sigle-line auto-resize"
                        contentEditable
                        onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                        suppressContentEditableWarning
                    >
                        {field.label}
                    </div>
                    <span className={`text-danger auto-resize pos-left  required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <input 
                type="text" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                placeholder={`请输入${field.label}`}
                disabled={previewMode}
                />
            </div>
            );

        // 其他字段类型保持原样
        case 'textarea':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex items-center ">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <textarea 
                className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-[80px]" 
                placeholder={`请输入${field.label}`}
                disabled={previewMode}
                ></textarea>
            </div>
            );

        case 'number':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <input 
                type="number" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                placeholder={`请输入${field.label}`}
                disabled={previewMode}
                />
            </div>
            );

        case 'date':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <input 
                type="date" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                disabled={previewMode}
                />
            </div>
            );

        case 'select':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md" disabled={previewMode}>
                <option value="">请选择</option>
                {field.options.map((option, index) => (
                    <option key={index} value={`option${index + 1}`}>{option}</option>
                ))}
                </select>
            </div>
            );

        case 'radio':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <div className="radio-group flex-row space-y-2">
                {field.options.map((option, index) => (
                    <label key={index} className="flex items-center text-sigle-line   m-l-2">
                    <input 
                        type="radio" 
                        name={field.id} 
                        value={`option${index + 1}`} 
                        className="mr-2"
                        disabled={previewMode}
                    />
                    <span className="text-black m-l-2 auto-resize">{option}</span>
                    </label>
                ))}
                </div>
            </div>
            );

        case 'checkbox':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <div className="checkbox-group   flex-row space-y-2">
                {field.options.map((option, index) => (
                    <label key={index} className="flex items-center text-sigle-line   m-l-2">
                    <input 
                        type="checkbox" 
                        value={`option${index + 1}`} 
                        className="mr-2"
                        disabled={previewMode}
                    />
                    <span className="text-black m-l-2 auto-resize">{option}</span>
                    </label>
                ))}
                </div>
            </div>
            );

        case 'upload':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <div className="upload-area">
                <FaCloudUploadAlt className="text-3xl text-gray-400 mb-2" />
                <p className="text-gray-500">点击或拖拽文件到此处上传</p>
                <p className="text-xs text-gray-400 mt-1">支持JPG、PNG、PDF格式，最大5MB</p>
                </div>
            </div>
            );

        case 'divider':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={`form-field form-field-hover py-4 ${isSelected ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="divider">
                <div 
                    className="divider-text"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                </div>
            </div>
            );

        case 'goodslist':
            return (
            <div 
                key={field.id}
                id={field.id}
                className={fieldClasses}
                onClick={(e) => { e.stopPropagation(); selectField(field.id); }}
            >
                <div className="mb-2 flex-row items-center">
                <div 
                    className="field-label text-sigle-line auto-resize"
                    contentEditable
                    onBlur={(e) => updateFieldProperty(field.id, 'label', e.target.innerText)}
                    suppressContentEditableWarning
                >
                    {field.label}
                </div>
                <span className={`text-danger auto-resize pos-left required-mark ${field.required ? '' : 'hidden'}`}>*</span>
                </div>
                <div className="goods-list">
                <div className="item-group">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">申请类别</label>
                        <select className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md" disabled={previewMode}>
                        <option value="">请选择</option>
                        <option value="办公设备">办公设备</option>
                        <option value="办公用品">办公用品</option>
                        <option value="电子设备">电子设备</option>
                        <option value="软件授权">软件授权</option>
                        <option value="其他">其他</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">申请物件</label>
                        <input 
                        type="text" 
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md" 
                        placeholder="例如：笔记本电脑"
                        disabled={previewMode}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">申请数量</label>
                        <input 
                        type="number" 
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md" 
                        min="1" 
                        value="1"
                        disabled={previewMode}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">申请金额</label>
                        <input 
                        type="number" 
                        className="w-full px-2 py-1 text-sm border border-gray-300 bg-gray-100 rounded-md" 
                        placeholder="由审批人填写" 
                        disabled
                        />
                    </div>
                    </div>
                </div>
                {!previewMode && (
                    <button type="button" className="add-item-btn">
                    <FaPlus className="mr-1" />添加项目
                    </button>
                )}
                </div>
            </div>
            );

        default:
            return null;
        }
    };

    // 渲染字段行（处理短文本的特殊布局）
    const renderFieldRows = () => {
        const rows = [];
        const currentRow = [];
        
        fields.forEach((field, index) => {
        // 处理短文本的行布局：两个短文本在一行
        if (field.type === 'shorttext') {
            currentRow.push(field);
            
            // 当短文本数量达到2个或是最后一个字段时，创建新行
            if (currentRow.length === 2 || index === fields.length - 1) {
            rows.push(
                <div key={`row-${rows.length}`} className="field-row">
                {currentRow.map(renderField)}
                </div>
            );
            currentRow.length = 0;
            }
        } else {
            // 非短文本，先处理当前行中的短文本
            if (currentRow.length > 0) {
            rows.push(
                <div key={`row-${rows.length}`} className="field-row">
                {currentRow.map(renderField)}
                </div>
            );
            currentRow.length = 0;
            }
            
            // 添加非短文本字段
            rows.push(
            <div key={`row-${rows.length}`}>
                {renderField(field)}
            </div>
            );
        }
        });
        
        return rows;
    };

    // 渲染属性面板
    const renderPropertiesPanel = () => {
        const selectedField = fields.find(f => f.id === selectedFieldId);
        if (!selectedField) {
        return (
            <div className="text-center text-gray-500 py-10">
            <FaHandPointer className="text-3xl mb-2" />
            <p>选择一个表单组件进行编辑</p>
            </div>
        );
        }

        return (
        <div>
            <div className="property-group mb-4">
            <h4>基础属性</h4>
            <div className="property-item mb-3">
                <label>字段类型</label>
                <input 
                type="text" 
                value={getDefaultLabel(selectedField.type)} 
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md bg-gray-50" 
                disabled
                />
            </div>
            <div className="property-item mb-3">
                <label>标签文本</label>
                <input 
                type="text" 
                value={selectedField.label} 
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md"
                onChange={(e) => updateFieldProperty(selectedField.id, 'label', e.target.value)}
                />
            </div>
            <div className="property-item flex-row items-center">
                
                <input 
                type="checkbox" 
                id="propRequired"
                className="custom-checkbox"
                checked={selectedField.required}
                onChange={(e) => updateFieldProperty(selectedField.id, 'required', e.target.checked)}
                /> 
                <label htmlFor="propRequired" className="ml-20 text-xs text-gray-500 text-sigle-line auto-resize">是否必填</label>     
            </div>
            </div>

            {['select', 'radio', 'checkbox'].includes(selectedField.type) && (
            <div className="property-group mb-4">
                <h4>选项设置</h4>
                <div className="options-container space-y-2">
                {selectedField.options.map((option, index) => (
                    <div key={index} className="option-item">
                    <input 
                        type="text" 
                        value={option} 
                        className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded-md mr-2"
                        onChange={(e) => updateOption(selectedField.id, index, e.target.value)}
                    />
                    <button 
                        type="button" 
                        className="option-close-btn delete-option-btn text-gray-400 hover:text-danger"
                        onClick={() => deleteOption(selectedField.id, index)}
                    >
                        <FaTimes />
                    </button>
                    </div>
                ))}
                </div>
                <button 
                type="button" 
                className="mt-2 text-xs text-primary flex items-center text-center blue-back-color justify-center transition-colors"
                onClick={() => addOption(selectedField.id)}
                >
                <FaPlus className="mr-1" />添加选项
                </button>
            </div>
            )}

            {selectedField.type !== null && (
            <div className="property-group">
                <button 
                type="button" 
                className="blue-back-color w-full text-danger hover:text-danger/80 text-sm py-2 border border-danger/30 rounded-md hover:bg-danger/5 transition-colors flex items-center justify-center"
                onClick={() => deleteField(selectedField.id)}
                >
                <FaTrash className="mr-1" />删除字段
                </button>
            </div>
            )}
        </div>
        );
    };

    // 取消选中
    const handleCanvasClick = () => {
        setSelectedFieldId(null);
        
    };

    // 渲染预览
    const renderPreview = () => (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-8">
        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all p-4">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
            <h3 className="font-medium">表单预览</h3>
            <button 
                onClick={() => setPreviewMode(false)}
                className="close-btn"
            >
                <FaTimes />
            </button>
            </div>
            <div className="p-8">
            <div className="text-center mb-10">
                <h2 className="text-2xl font-bold mb-2">{formTitle}</h2>
                <p className="text-gray-500">{formDescription}</p>
            </div>
            
            <div className="space-y-5">
                {renderFieldRows()}
            </div>
            
            <div className="mt-10 text-center">
                <button className="submit-btn">
                提交
                </button>
            </div>
            </div>
        </div>
        </div>
    );
// 这里是流程设计的定义函数和常量
// 节点类型定义
// const NODE_TYPES = {
//   START: 'start',
//   APPROVER: 'approver',
//   CONDITION: 'condition',
//   PARALLEL: 'parallel',
//   CCPY: 'ccpy',
//   END: 'end'
// };

// // 初始节点数据
// const initialNodes = [
//   {
//     id: 'start',
//     type: NODE_TYPES.START,
//     title: '发起申请',
//     x: 50,
//     y: 50,
//     width: 120,
//     height: 60,
//     nextNodeId: null,
//     properties: {
//       name: '申请发起人',
//       department: '所有部门',
//       form: '通用审批表单'
//     }
//   },
//   {
//     id: 'end',
//     type: NODE_TYPES.END,
//     title: '结束申请',
//     x: 50,
//     y: 500,
//     width: 120,
//     height: 60,
//     nextNodeId: null,
//     properties: {
//       message: '审批流程已完成',
//       notification: true
//     }
//   }
// ];


//   const [nodes, setNodes] = useState(initialNodes);
//   const [selectedNodeId, setSelectedNodeId] = useState(null);
//   const [isPreviewMode, setIsPreviewMode] = useState(false);
//   const [addMenuPosition, setAddMenuPosition] = useState(null);
//   const [showAddMenu, setShowAddMenu] = useState(false);
//   const [currentNodeId, setCurrentNodeId] = useState(null);
//   const canvasRef = useRef(null);

//   // 选中节点
//   const selectNode = (nodeId) => {
//     if (isPreviewMode) return;
//     setSelectedNodeId(nodeId);
//   };

//   // 获取选中的节点
//   const getSelectedNode = () => {
//     return nodes.find(node => node.id === selectedNodeId);
//   };

//   // 更新节点属性
//   const updateNodeProperty = (property, value) => {
//     const updatedNodes = nodes.map(node => {
//       if (node.id === selectedNodeId) {
//         return {
//           ...node,
//           properties: {
//             ...node.properties,
//             [property]: value
//           }
//         };
//       }
//       return node;
//     });
//     setNodes(updatedNodes);
//   };

//   // 添加新节点
//   const addNode = (type) => {
//     setShowAddMenu(false);
//     if (!currentNodeId) return;

//     const currentNode = nodes.find(n => n.id === currentNodeId);
//     if (!currentNode) return;

//     // 生成唯一ID
//     const newNodeId = `${type}-${Date.now()}`;
    
//     // 计算新节点位置（当前节点右侧150px，垂直对齐）
//     const newX = currentNode.x + currentNode.width + 150;
//     const newY = currentNode.y;

//     // 节点默认属性
//     let defaultProperties = {};
//     let nodeTitle = '';
//     let nodeWidth = 150;
//     let nodeHeight = 80;

//     switch (type) {
//       case NODE_TYPES.APPROVER:
//         nodeTitle = '审批人';
//         defaultProperties = {
//           name: '审批人',
//           role: '部门经理',
//           action: '审批通过/驳回',
//           timeout: '3天',
//           notify: true
//         };
//         break;
//       case NODE_TYPES.CONDITION:
//         nodeTitle = '条件分支';
//         nodeWidth = 180;
//         defaultProperties = {
//           condition: '金额 > 1000元',
//           trueBranch: '继续审批',
//           falseBranch: '直接通过'
//         };
//         break;
//       case NODE_TYPES.PARALLEL:
//         nodeTitle = '并行审批';
//         nodeWidth = 180;
//         defaultProperties = {
//           approvers: ['审批人1', '审批人2'],
//           minApprovers: 1,
//           completeCondition: '任意通过'
//         };
//         break;
//       case NODE_TYPES.CCPY:
//         nodeTitle = '抄送';
//         defaultProperties = {
//           users: ['抄送人1', '抄送人2'],
//           notifyType: '邮件通知',
//           includeDetails: true
//         };
//         break;
//       default:
//         return;
//     }

//     // 创建新节点
//     const newNode = {
//       id: newNodeId,
//       type,
//       title: nodeTitle,
//       x: newX,
//       y: newY,
//       width: nodeWidth,
//       height: nodeHeight,
//       nextNodeId: currentNode.nextNodeId, // 继承当前节点的下一个节点
//       properties: defaultProperties
//     };

//     // 更新当前节点的下一个节点为新节点
//     const updatedNodes = nodes.map(node => {
//       if (node.id === currentNodeId) {
//         return { ...node, nextNodeId: newNodeId };
//       }
//       return node;
//     });

//     // 添加新节点到节点列表
//     setNodes([...updatedNodes, newNode]);
//     // 选中新添加的节点
//     setSelectedNodeId(newNodeId);
//   };

//   // 删除节点
//   const deleteNode = () => {
//     if (!selectedNodeId || 
//         selectedNodeId === 'start' || 
//         selectedNodeId === 'end') {
//       return;
//     }

//     const nodeToDelete = nodes.find(n => n.id === selectedNodeId);
//     const previousNode = nodes.find(n => n.nextNodeId === selectedNodeId);
//     const nextNodeId = nodeToDelete.nextNodeId;

//     // 更新前一个节点的nextNodeId
//     let updatedNodes = nodes.map(node => {
//       if (previousNode && node.id === previousNode.id) {
//         return { ...node, nextNodeId };
//       }
//       return node;
//     });

//     // 从节点列表中删除节点
//     updatedNodes = updatedNodes.filter(node => node.id !== selectedNodeId);
//     setNodes(updatedNodes);
//     setSelectedNodeId(null);
//   };

//   // 清空画布
//   const clearCanvas = () => {
//     if (window.confirm('确定要清空画布吗？这将重置为初始状态。')) {
//       setNodes(initialNodes);
//       setSelectedNodeId(null);
//     }
//   };

//   // 切换预览模式
//   const togglePreviewMode = () => {
//     setIsPreviewMode(!isPreviewMode);
//     if (isPreviewMode) {
//       setSelectedNodeId(null);
//       setShowAddMenu(false);
//     }
//   };

//   // 处理节点拖拽
//   const [isDragging, setIsDragging] = useState(false);
//   const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//   const [draggedNodeId, setDraggedNodeId] = useState(null);

//   const startDrag = (e, nodeId) => {
//     if (isPreviewMode || nodeId === 'start' || nodeId === 'end') return;
    
//     const node = nodes.find(n => n.id === nodeId);
//     if (!node) return;

//     setIsDragging(true);
//     setDraggedNodeId(nodeId);
//     setDragOffset({
//       x: e.clientX - node.x,
//       y: e.clientY - node.y
//     });
//     selectNode(nodeId);
//     e.stopPropagation();
//   };

//   const handleDrag = (e) => {
//     if (!isDragging || !draggedNodeId) return;

//     const newX = e.clientX - dragOffset.x;
//     const newY = e.clientY - dragOffset.y;

//     // 更新节点位置
//     const updatedNodes = nodes.map(node => {
//       if (node.id === draggedNodeId) {
//         return { ...node, x: newX, y: newY };
//       }
//       return node;
//     });

//     setNodes(updatedNodes);
//   };

//   const stopDrag = () => {
//     setIsDragging(false);
//     setDraggedNodeId(null);
//   };

//   // 处理添加菜单显示
//   const handleAddButtonClick = (e, nodeId) => {
//     if (isPreviewMode || nodeId === 'end') return;
    
//     e.stopPropagation();
//     const node = nodes.find(n => n.id === nodeId);
//     if (!node) return;

//     // 计算菜单位置
//     const menuX = node.x + node.width;
//     const menuY = node.y;
    
//     setAddMenuPosition({ x: menuX, y: menuY });
//     setCurrentNodeId(nodeId);
//     setShowAddMenu(true);
//   };

//   // 点击画布空白处关闭菜单
//   const handleCanvasClick_node = () => {
//     setShowAddMenu(false);
//   };

//   // 绘制连接线
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const ctx = canvas.getContext('2d');
//     // 设置画布尺寸为容器尺寸
//     canvas.width = canvas.parentElement.clientWidth;
//     canvas.height = canvas.parentElement.clientHeight;

//     // 清除画布
//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     // 绘制连接线
//     nodes.forEach(node => {
//       if (node.nextNodeId) {
//         const nextNode = nodes.find(n => n.id === node.nextNodeId);
//         if (nextNode) {
//           // 计算起点和终点
//           const startX = node.x + node.width;
//           const startY = node.y + node.height / 2;
//           const endX = nextNode.x;
//           const endY = nextNode.y + nextNode.height / 2;

//           // 绘制连接线
//           ctx.beginPath();
//           ctx.moveTo(startX, startY);
          
//           // 添加一个控制点，使线条更平滑
//           const controlX = (startX + endX) / 2;
//           ctx.quadraticCurveTo(controlX, startY, controlX, (startY + endY) / 2);
//           ctx.quadraticCurveTo(controlX, endY, endX, endY);
          
//           ctx.strokeStyle = '#999';
//           ctx.lineWidth = 1.5;
//           ctx.stroke();

//           // 绘制箭头
//           const arrowSize = 6;
//           const angle = Math.atan2(endY - (startY + endY) / 2, endX - controlX);
          
//           ctx.beginPath();
//           ctx.moveTo(endX, endY);
//           ctx.lineTo(
//             endX - arrowSize * Math.cos(angle - Math.PI / 6),
//             endY - arrowSize * Math.sin(angle - Math.PI / 6)
//           );
//           ctx.lineTo(
//             endX - arrowSize * Math.cos(angle + Math.PI / 6),
//             endY - arrowSize * Math.sin(angle + Math.PI / 6)
//           );
//           ctx.closePath();
//           ctx.fillStyle = '#999';
//           ctx.fill();
//         }
//       }
//     });
//   }, [nodes]);

//   // 渲染属性面板
//   const renderPropertiesPanel_node = () => {
//     const selectedNode = getSelectedNode();
//     if (!selectedNode) {
//       return (
//         <div className="properties-panel empty">
//           <div>
//             <i className="fas fa-arrow-left" style={{ fontSize: '24px', marginBottom: '8px' }}></i>
//             <p>请选择一个节点编辑属性</p>
//           </div>
//         </div>
//       );
//     }

//     // 根据节点类型渲染不同的属性
//     switch (selectedNode.type) {
//       case NODE_TYPES.START:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>发起申请属性</h3>
//               <button className="delete-button" disabled>
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">发起人名称</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.name}
//                 onChange={(e) => updateNodeProperty('name', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">适用部门</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.department}
//                 onChange={(e) => updateNodeProperty('department', e.target.value)}
//                 disabled={isPreviewMode}
//               >
//                 <option value="所有部门">所有部门</option>
//                 <option value="技术部">技术部</option>
//                 <option value="市场部">市场部</option>
//                 <option value="财务部">财务部</option>
//                 <option value="人力资源部">人力资源部</option>
//               </select>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">使用表单</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.form}
//                 onChange={(e) => updateNodeProperty('form', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
//           </div>
//         );

//       case NODE_TYPES.APPROVER:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>审批人属性</h3>
//               <button 
//                 className="delete-button" 
//                 onClick={deleteNode}
//                 disabled={isPreviewMode}
//               >
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">审批人</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.name}
//                 onChange={(e) => updateNodeProperty('name', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">角色</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.role}
//                 onChange={(e) => updateNodeProperty('role', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">可执行操作</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.action}
//                 onChange={(e) => updateNodeProperty('action', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">审批时限</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.timeout}
//                 onChange={(e) => updateNodeProperty('timeout', e.target.value)}
//                 disabled={isPreviewMode}
//               >
//                 <option value="1天">1天</option>
//                 <option value="3天">3天</option>
//                 <option value="5天">5天</option>
//                 <option value="7天">7天</option>
//                 <option value="无限制">无限制</option>
//               </select>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">超时提醒</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.notify}
//                 onChange={(e) => updateNodeProperty('notify', e.target.value === 'true')}
//                 disabled={isPreviewMode}
//               >
//                 <option value="true">启用</option>
//                 <option value="false">禁用</option>
//               </select>
//             </div>
//           </div>
//         );

//       case NODE_TYPES.CONDITION:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>条件分支属性</h3>
//               <button 
//                 className="delete-button" 
//                 onClick={deleteNode}
//                 disabled={isPreviewMode}
//               >
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">判断条件</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.condition}
//                 onChange={(e) => updateNodeProperty('condition', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">条件成立分支</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.trueBranch}
//                 onChange={(e) => updateNodeProperty('trueBranch', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">条件不成立分支</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.falseBranch}
//                 onChange={(e) => updateNodeProperty('falseBranch', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
//           </div>
//         );

//       case NODE_TYPES.PARALLEL:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>并行审批属性</h3>
//               <button 
//                 className="delete-button" 
//                 onClick={deleteNode}
//                 disabled={isPreviewMode}
//               >
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">审批人列表</label>
//               <div className="approvers-list">
//                 {selectedNode.properties.approvers.map((approver, index) => (
//                   <div key={index} className="approver-item">
//                     <input
//                       type="text"
//                       className="property-input"
//                       value={approver}
//                       onChange={(e) => {
//                         const newApprovers = [...selectedNode.properties.approvers];
//                         newApprovers[index] = e.target.value;
//                         updateNodeProperty('approvers', newApprovers);
//                       }}
//                       disabled={isPreviewMode}
//                     />
//                   </div>
//                 ))}
//               </div>
              
//               <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
//                 <button 
//                   className="add-approver-btn"
//                   onClick={() => {
//                     const newApprovers = [...selectedNode.properties.approvers, `审批人${selectedNode.properties.approvers.length + 1}`];
//                     updateNodeProperty('approvers', newApprovers);
//                   }}
//                   disabled={isPreviewMode}
//                 >
//                   <i className="fas fa-plus"></i>
//                 </button>
//                 <button 
//                   className="remove-approver-btn"
//                   onClick={() => {
//                     if (selectedNode.properties.approvers.length > 2) {
//                       const newApprovers = selectedNode.properties.approvers.slice(0, -1);
//                       updateNodeProperty('approvers', newApprovers);
//                     }
//                   }}
//                   disabled={isPreviewMode || selectedNode.properties.approvers.length <= 2}
//                 >
//                   <i className="fas fa-minus"></i>
//                 </button>
//               </div>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">通过条件</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.completeCondition}
//                 onChange={(e) => {
//                   updateNodeProperty('completeCondition', e.target.value);
//                   updateNodeProperty('minApprovers', e.target.value === '任意通过' ? 1 : selectedNode.properties.approvers.length);
//                 }}
//                 disabled={isPreviewMode}
//               >
//                 <option value="任意通过">任意一个通过</option>
//                 <option value="全部通过">全部通过</option>
//               </select>
//             </div>
//           </div>
//         );

//       case NODE_TYPES.CCPY:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>抄送属性</h3>
//               <button 
//                 className="delete-button" 
//                 onClick={deleteNode}
//                 disabled={isPreviewMode}
//               >
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">抄送人</label>
//               <div className="approvers-list">
//                 {selectedNode.properties.users.map((user, index) => (
//                   <div key={index} className="approver-item">
//                     <input
//                       type="text"
//                       className="property-input"
//                       value={user}
//                       onChange={(e) => {
//                         const newUsers = [...selectedNode.properties.users];
//                         newUsers[index] = e.target.value;
//                         updateNodeProperty('users', newUsers);
//                       }}
//                       disabled={isPreviewMode}
//                     />
//                   </div>
//                 ))}
//               </div>
              
//               <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
//                 <button 
//                   className="add-approver-btn"
//                   onClick={() => {
//                     const newUsers = [...selectedNode.properties.users, `抄送人${selectedNode.properties.users.length + 1}`];
//                     updateNodeProperty('users', newUsers);
//                   }}
//                   disabled={isPreviewMode}
//                 >
//                   <i className="fas fa-plus"></i>
//                 </button>
//                 <button 
//                   className="remove-approver-btn"
//                   onClick={() => {
//                     if (selectedNode.properties.users.length > 1) {
//                       const newUsers = selectedNode.properties.users.slice(0, -1);
//                       updateNodeProperty('users', newUsers);
//                     }
//                   }}
//                   disabled={isPreviewMode || selectedNode.properties.users.length <= 1}
//                 >
//                   <i className="fas fa-minus"></i>
//                 </button>
//               </div>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">通知方式</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.notifyType}
//                 onChange={(e) => updateNodeProperty('notifyType', e.target.value)}
//                 disabled={isPreviewMode}
//               >
//                 <option value="邮件通知">邮件通知</option>
//                 <option value="系统消息">系统消息</option>
//                 <option value="短信通知">短信通知</option>
//                 <option value="全部">全部</option>
//               </select>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">包含审批详情</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.includeDetails}
//                 onChange={(e) => updateNodeProperty('includeDetails', e.target.value === 'true')}
//                 disabled={isPreviewMode}
//               >
//                 <option value="true">是</option>
//                 <option value="false">否</option>
//               </select>
//             </div>
//           </div>
//         );

//       case NODE_TYPES.END:
//         return (
//           <div className="properties-panel">
//             <div className="panel-header">
//               <h3>结束节点属性</h3>
//               <button className="delete-button" disabled>
//                 <i className="fas fa-trash"></i> 删除
//               </button>
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">完成消息</label>
//               <input
//                 type="text"
//                 className="property-input"
//                 value={selectedNode.properties.message}
//                 onChange={(e) => updateNodeProperty('message', e.target.value)}
//                 disabled={isPreviewMode}
//               />
//             </div>
            
//             <div className="property-group">
//               <label className="property-label">发送完成通知</label>
//               <select
//                 className="property-select"
//                 value={selectedNode.properties.notification}
//                 onChange={(e) => updateNodeProperty('notification', e.target.value === 'true')}
//                 disabled={isPreviewMode}
//               >
//                 <option value="true">启用</option>
//                 <option value="false">禁用</option>
//               </select>
//             </div>
//           </div>
//         );

//       default:
//         return null;
//     }
//   };



//这里是交互视图
    return(
        <div className="flow-editor-container">
            {/* 编辑器头部 */}
            <div className="editor-header">
                
                <h2 className="editor-title">
                    {flowId ? '编辑流程' : '创建新流程'}
                </h2>
                <div className="header-actions">
                    <button class="preview-btn">
                        <svg class="preview-icon" width="24" height="16" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="2">
                            <ellipse cx="12" cy="8" rx="10" ry="6"></ellipse>
                            <path d="M12 11s-4-2-4-4 4-4 4-4 4 2 4 4-4 4-4 4"></path>
                        </svg>
                        <span class="preview-text">预览</span>
                    </button>
                    <button class="save_draft_btn">
                        <i class="fas fa-file-alt"></i>
                        保存为草稿
                    </button>
                    <button className="use_btn" onClick={handlePublish}>
                    <i className="fas fa-save"></i>
                    发布流程
                    </button>
                </div>
            </div>
            <div className="editor-content">
                {/* 编辑器选项卡导航 */}
                <div className="editor-tabs">
                {editorTabs.map(tab => (
                    <button
                    key={tab.id}
                    className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                    >
                    <i className={`fa ${tab.icon}`}></i>
                    <span className="tab-name">{tab.name}</span>
                    </button>
                ))}
                </div>
                {/* 选项卡内容 */}
                <div className="tab-content">
                    {/* 基本设置 */}
                    {activeTab === 'basic' && (
                        <div className="basic-settings">
                            <h3 className="section-title">流程基本信息</h3>
                            <div className="form-fields">
                                <div className="form-field">
                                    <label className='field-label'>
                                        流程名称 <span className="required-mark">*</span>
                                    </label>
                                    <input 
                                    value={mockFlowData.name}
                                    onChange={(value)=>handleFlowDataChange('name',value)}
                                    placeholder="请输入流程名称"/>
                                </div>
                                <div className="form-field">
                                    <label className="field-label">
                                        流程分类 <span className="required-mark">*</span>
                                    </label>
                                    <select
                                        value={mockFlowData.category}
                                        onChange={(value) => handleFlowDataChange('category', value)}
                                        options={[
                                        { value: 'apply', label: '申领类' },
                                        { value: 'repair', label: '报修类' },
                                        ]}
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label">
                                        流程说明
                                    </label>
                                    <textarea
                                        value={mockFlowData.description}
                                        onChange={(value) => handleFlowDataChange('description', value)}
                                        placeholder="请输入流程说明"
                                        rows={4}
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label">流程版本</label>
                                    <input
                                        value={mockFlowData.version}
                                        disabled
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label">
                                        流程状态
                                    </label>
                                    <div className="status-toggle">
                                        <checkbox
                                        checked={mockFlowData.status === 'active'}
                                        onChange={(checked) => 
                                            handleFlowDataChange('status', checked ? 'active' : 'inactive')
                                        }
                                        label={mockFlowData.status === 'active' ? '启用流程' : '禁用流程'}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* 表单设计 */}
                    {activeTab === 'form' &&(
                       <div className="form-all">
                        {/* 顶部导航 */}
                        <header className="bg-white border-b border-gray-200 py-3 px-6 flex justify-between items-center">
                            <div className="header-left">
                            <FaWpforms className="text-primary text-2xl mr-3" />
                            <h1 className="text-xl font-semibold">表单设计器</h1>
                            </div>
                            <div className="header-active">
                            <button 
                                onClick={() => setPreviewMode(true)}
                                className="preview-btn-2"
                            >
                                <FaEye className="mr-2" />预览
                            </button>
                            <button 
                                onClick={saveForm}
                                className="save-btn"
                            >
                                <FaSave className="mr-2" />保存
                            </button>
                            </div>
                        </header>
                        
                        {/* 主内容区 */}
                        <div className="main-content">
                            {/* 左侧组件库 */}
                            <div className="components-panel">
                            <h3 className="panel-title">表单组件库</h3>
                            <div className="components-list scrollbar-thin">
                                {formComponents.map(component => (
                                <div
                                    key={component.id}
                                    className="form-component component-hover"
                                    onClick={() => addFormField(component.id)}
                                >
                                    <span className="text-primary">{component.icon}</span>
                                    <span className="component-name">{component.name}</span>
                                </div>
                                ))}
                            </div>
                            </div>
                            
                            {/* 中间表单设计区 */}
                            <div className="form-canvas-panel">
                            <div 
                                id="formCanvas" 
                                className="panel-shadow"
                                onClick={handleCanvasClick}
                            >
                                <div className="text-center mb-10">
                                <h2 
                                    className="text-2xl font-bold mb-2 outline-none cursor-text pos-center" 
                                    contentEditable
                                    onBlur={(e) => setFormTitle(e.target.innerText)}
                                    suppressContentEditableWarning
                                >
                                    {formTitle}
                                </h2>
                                <p 
                                    className="text-gray-500 outline-none cursor-text pos-center" 
                                    contentEditable
                                    onBlur={(e) => setFormDescription(e.target.innerText)}
                                    suppressContentEditableWarning
                                >
                                    {formDescription}
                                </p>
                                </div>
                                
                                <div id="formFields" className="space-y-5">
                                {renderFieldRows()}
                                </div>
                                
                                {!previewMode && (
                                <div className="mt-10 text-center">
                                    <button className="submit-btn">
                                    提交
                                    </button>
                                </div>
                                )}
                            </div>
                            </div>
                            
                            {/* 右侧属性配置区 */}
                            <div className="properties-panel">
                            <h3 className="panel-title">属性设置</h3>
                            <div className="properties-content scrollbar-thin">
                                {renderPropertiesPanel()}
                            </div>
                            </div>
                        </div>
                        
                        {/* 预览模态框 */}
                        {previewMode && renderPreview()}
                    </div> 
                    )}
                    {/* 流程设计器 */}
                    {activeTab === 'flow' &&(
                      
                      //  <div className="approval-flow-designer">
                      //   {/* 左侧面板 */}
                      //   <div className="left-panel">
                      //       {/* 工具栏 */}
                      //       <div className="toolbar">
                      //       <button 
                      //           className="toolbar-btn clear-btn" 
                      //           onClick={clearCanvas}
                      //           disabled={isPreviewMode}
                      //       >
                      //           <i className="fas fa-broom"></i> 清空画布
                      //       </button>
                      //       <button 
                      //           className="toolbar-btn preview-btn" 
                      //           onClick={togglePreviewMode}
                      //       >
                      //           <i className={`fas ${isPreviewMode ? 'fa-edit' : 'fa-eye'}`}></i>
                      //           {isPreviewMode ? ' 退出预览' : ' 预览流程'}
                      //       </button>
                      //       </div>
                            
                      //       {/* 画布容器 */}
                      //       <div 
                      //       className="canvas-container" 
                      //       onClick={handleCanvasClick_node}
                      //       onMouseMove={handleDrag}
                      //       onMouseUp={stopDrag}
                      //       onMouseLeave={stopDrag}
                      //       >
                      //       {/* 连接线画布 */}
                      //       <canvas ref={canvasRef} className="canvas"></canvas>
                            
                      //       {/* 节点容器 */}
                      //       <div className="nodes-container">
                      //           {nodes.map(node => (
                      //           <div
                      //               key={node.id}
                      //               className={`flow-node ${node.type} ${selectedNodeId === node.id ? 'selected' : ''}`}
                      //               style={{
                      //               left: `${node.x}px`,
                      //               top: `${node.y}px`,
                      //               width: `${node.width}px`,
                      //               height: `${node.height}px`
                      //               }}
                      //               onClick={() => selectNode(node.id)}
                      //               onMouseDown={(e) => startDrag(e, node.id)}
                      //           >
                      //               <div className="node-title">{node.title}</div>
                      //               <div className="node-content">
                      //               {node.type === NODE_TYPES.CONDITION && (
                      //                   <span className="condition-text">
                      //                   {node.properties.condition || '设置判断条件'}
                      //                   </span>
                      //               )}
                      //               {node.type === NODE_TYPES.PARALLEL && (
                      //                   <span>
                      //                   {node.properties.approvers.length}人并行审批
                      //                   </span>
                      //               )}
                      //               {node.type === NODE_TYPES.CCPY && (
                      //                   <span>
                      //                   {node.properties.users.length}人
                      //                   </span>
                      //               )}
                      //               </div>
                                    
                      //               {/* 添加按钮 - 开始节点有，结束节点没有 */}
                      //               {node.id !== 'end' && (
                      //               <div className="node-add-buttons">
                      //                   <div 
                      //                   className="add-button"
                      //                   onClick={(e) => handleAddButtonClick(e, node.id)}
                      //                   >
                      //                   <i className="fas fa-plus"></i>
                      //                   </div>
                      //               </div>
                      //               )}
                      //           </div>
                      //           ))}
                      //       </div>
                            
                      //       {/* 添加节点菜单 */}
                      //       {showAddMenu && addMenuPosition && (
                      //           <div 
                      //           className="add-node-menu"
                      //           style={{
                      //               position: 'absolute',
                      //               left: `${addMenuPosition.x}px`,
                      //               top: `${addMenuPosition.y}px`,
                      //               background: 'white',
                      //               border: '1px solid #ddd',
                      //               borderRadius: '4px',
                      //               boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      //               padding: '4px 0',
                      //               zIndex: 100,
                      //               minWidth: '120px'
                      //           }}
                      //           >
                      //           <div 
                      //               className="menu-item"
                      //               style={{
                      //               padding: '8px 12px',
                      //               cursor: 'pointer',
                      //               display: 'flex',
                      //               alignItems: 'center',
                      //               gap: '8px',
                      //               fontSize: '14px'
                      //               }}
                      //               onClick={() => addNode(NODE_TYPES.APPROVER)}
                      //           >
                      //               <i className="fas fa-user-check"></i> 审批
                      //           </div>
                      //           <div 
                      //               className="menu-item"
                      //               style={{
                      //               padding: '8px 12px',
                      //               cursor: 'pointer',
                      //               display: 'flex',
                      //               alignItems: 'center',
                      //               gap: '8px',
                      //               fontSize: '14px'
                      //               }}
                      //               onClick={() => addNode(NODE_TYPES.CONDITION)}
                      //           >
                      //               <i className="fas fa-code-branch"></i> 条件
                      //           </div>
                      //           <div 
                      //               className="menu-item"
                      //               style={{
                      //               padding: '8px 12px',
                      //               cursor: 'pointer',
                      //               display: 'flex',
                      //               alignItems: 'center',
                      //               gap: '8px',
                      //               fontSize: '14px'
                      //               }}
                      //               onClick={() => addNode(NODE_TYPES.PARALLEL)}
                      //           >
                      //               <i className="fas fa-users"></i> 并行
                      //           </div>
                      //           <div 
                      //               className="menu-item"
                      //               style={{
                      //               padding: '8px 12px',
                      //               cursor: 'pointer',
                      //               display: 'flex',
                      //               alignItems: 'center',
                      //               gap: '8px',
                      //               fontSize: '14px'
                      //               }}
                      //               onClick={() => addNode(NODE_TYPES.CCPY)}
                      //           >
                      //               <i className="fas fa-share-alt"></i> 抄送
                      //           </div>
                      //           </div>
                      //       )}
                            
                      //       {/* 预览模式覆盖层 */}
                      //       {isPreviewMode && (
                      //           <>
                      //           <div className="preview-overlay"></div>
                      //           <div className="preview-message">
                      //               <i className="fas fa-info-circle"></i> 预览模式 - 点击"退出预览"返回编辑
                      //           </div>
                      //           </>
                      //       )}
                      //       </div>
                      //   </div>
                        
                        // {/* 右侧属性面板 */}
                        // <div className="right-panel">
                        //     {renderPropertiesPanel_node()}
                        // </div>
                        // </div>
                    <div className="flow-designer">
                      {/* 画布容器 */}
                      <div 
                        className="canvas-container" 
                        onClick={handleCanvasClick_node}
                        onMouseMove={handleDrag}
                        onMouseUp={stopDrag}
                        onMouseLeave={stopDrag}
                      >
                        
                      </div>
                    </div>
                    )}
                </div>
            </div>
        </div>
    );

}
export default FlowEditor;