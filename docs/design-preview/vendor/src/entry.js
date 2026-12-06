// 本地打包入口：渲染预览站全部真实组件演示（antd 6.7.2）
// 构建：npm install && npm run build（esbuild 产出 ../protable.js）
const React = require('react');
const { createRoot } = require('react-dom/client');
const { ConfigProvider, Tag, Button, Popconfirm, Input, Breadcrumb, Cascader,
  DatePicker, Form, InputNumber, Radio, Select, Slider, Switch, TimePicker,
  Transfer, TreeSelect, Upload, Avatar, Badge, Card, Descriptions, Tabs, Dropdown, Alert,
  Empty, List, Popover, Segmented, Statistic, Timeline, Tooltip, Tour, Tree,
  Drawer, App, Progress, Result, Spin, Watermark, Affix, BorderBeam, Table, Space } = require('antd');
const AntIcons = require('@ant-design/icons');
const { PlusOutlined, ImportOutlined, DeleteOutlined } = AntIcons;
const zhCN = require('antd/locale/zh_CN');
const dayjs = require('dayjs');
require('dayjs/locale/zh-cn');
const { ProTable, ProForm, ProFormText, ProFormSelect, ProFormDatePicker, ProFormTimePicker, ProFormDigit,
  ProFormCheckbox, ProFormRadio, ProFormSwitch, ProFormTextArea, ProFormRate, ProFormSlider, ProFormUploadDragger, ProFormGroup, ProCard, ProDescriptions, ProSkeleton,
  ModalForm, DrawerForm, StatisticCard } = require('@ant-design/pro-components');

const h = React.createElement;
const actionRef = { current: null };
let selectedRowKeys = [];

const data = [
  { no: 'REG-2026091201', name: '张伟', type: '个人登记', status: '正常', time: '2026-09-12 11:18' },
  { no: 'REG-2026091202', name: '李娜', type: '团体登记', status: '待处理', time: '2026-09-12 09:40' },
  { no: 'REG-2026091103', name: '王强', type: '个人登记', status: '正常', time: '2026-09-11 16:22' },
  { no: 'REG-2026091104', name: '赵敏', type: '个人登记', status: '异常', time: '2026-09-11 15:05' },
  { no: 'REG-2026091105', name: '刘洋', type: '团体登记', status: '正常', time: '2026-09-11 10:31' },
  { no: 'REG-2026091006', name: '陈静', type: '个人登记', status: '正常', time: '2026-09-10 17:48' },
  { no: 'REG-2026091007', name: '杨帆', type: '团体登记', status: '待处理', time: '2026-09-10 14:26' },
  { no: 'REG-2026091008', name: '周琪', type: '个人登记', status: '正常', time: '2026-09-10 09:15' },
  { no: 'REG-2026090909', name: '吴迪', type: '团体登记', status: '正常', time: '2026-09-09 15:33' },
  { no: 'REG-2026090910', name: '郑爽', type: '个人登记', status: '异常', time: '2026-09-09 11:57' },
  { no: 'REG-2026090811', name: '孙悦', type: '团体登记', status: '正常', time: '2026-09-08 16:44' },
  { no: 'REG-2026090812', name: '何超', type: '个人登记', status: '待处理', time: '2026-09-08 08:52' }
];

// ===== ProTable 共享列定义 =====
const nameCol = { title: '姓名', dataIndex: 'name' };
const typeCol = {
  title: '类型', dataIndex: 'type', align: 'center',
  valueEnum: { 个人登记: { text: '个人登记' }, 团体登记: { text: '团体登记' } },
  render: (_, record) => h(Tag, record.type === '团体登记' ? { color: 'blue' } : null, record.type)
};
const statusCol = {
  title: '状态', dataIndex: 'status', align: 'center',
  valueEnum: {
    正常: { text: '正常', status: 'Success' },
    待处理: { text: '待处理', status: 'Warning' },
    异常: { text: '异常', status: 'Error' }
  }
};
const timeCol = { title: '登记时间', dataIndex: 'time', search: false, align: 'center' };
const timeRangeCol = {
  title: '登记时间', dataIndex: 'timeRange', valueType: 'dateRange', hideInTable: true,
  search: { transform: (v) => ({ begin: v[0], end: v[1] }) }
};

function tableRequest(params) {
  const rows = data.filter((r) =>
    (!params.name || r.name.includes(params.name)) &&
    (!params.no || r.no.includes(params.no)) &&
    (!params.type || r.type === params.type) &&
    (!params.status || r.status === params.status) &&
    (!params.begin || r.time.slice(0, 10) >= params.begin) &&
    (!params.end || r.time.slice(0, 10) <= params.end));
  return Promise.resolve({ data: rows, total: rows.length, success: true });
}

function batchDelete() {
  selectedRowKeys.forEach((k) => {
    const i = data.findIndex((r) => r.no === k);
    if (i > -1) data.splice(i, 1);
  });
  selectedRowKeys = [];
  if (actionRef.current && actionRef.current.clearSelected) actionRef.current.clearSelected();
  if (actionRef.current && actionRef.current.reload) actionRef.current.reload();
}

// ===== 应用框架模版的数据：一级导航下的业务模块及其菜单（对应 skill 的 references/case/app-frame.md）=====
// 「首页」直达首页内容、不渲染侧边菜单，所以不在模块列表里
const FRAME_HOME = '首页';
const FRAME_MODULES = [
  { label: '执法线索管理', items: [
    { label: '线索登记', icon: 'FormOutlined' }, { label: '线索列表', icon: 'TableOutlined' },
    { label: '线索核查', icon: 'AuditOutlined' }, { label: '线索统计', icon: 'BarChartOutlined' }
  ] },
  { label: '执法行为管理', items: [
    { label: '行为记录', icon: 'ProfileOutlined' }, { label: '行为审核', icon: 'AuditOutlined' },
    { label: '行为统计', icon: 'BarChartOutlined' }
  ] },
  { label: '执法结果管理', items: [
    { label: '结果查询', icon: 'TableOutlined' }, { label: '结果归档', icon: 'FolderOutlined' }
  ] },
  { label: '执法协作管理', items: [
    { label: '协作任务', icon: 'CarryOutOutlined' }, { label: '协作单位', icon: 'TeamOutlined' }
  ] },
  { label: '执法辅助支撑', items: [
    { label: '知识库', icon: 'ReadOutlined' }, { label: '工具箱', icon: 'ToolOutlined' }
  ] },
  { label: '执法行为预警监督', items: [
    { label: '预警规则', icon: 'AlertOutlined' }, { label: '监督看板', icon: 'DashboardOutlined' }
  ] },
  { label: '低代码配置引擎', items: [
    { label: '表单设计', icon: 'AppstoreAddOutlined' }, { label: '流程配置', icon: 'NodeIndexOutlined' },
    { label: '数据源', icon: 'DatabaseOutlined' }
  ] },
  { label: '执法评价反馈', items: [
    { label: '评价问卷', icon: 'FileTextOutlined' }, { label: '反馈处理', icon: 'CommentOutlined' }
  ] }
];

// ===== 渲染入口：所有挂载点按 pkInit 防重入 =====
function mountDemo(id, renderFn) {
  const el = document.getElementById(id);
  if (!el || el.dataset.pkInit) return;
  el.dataset.pkInit = '1';
  createRoot(el).render(h(ConfigProvider, { locale: zhCN }, h('div', { style: { maxWidth: 560 } }, renderFn())));
}

function renderAll() {
  // ===== ProTable 复杂数据展示（页面模版 / 表格 共用） =====
  [document.getElementById('protable-mount'), document.getElementById('protable-component-mount')].forEach((el) => {
    if (!el || el.dataset.pkInit) return;
    el.dataset.pkInit = '1';
    const columns = [
      { title: '序号', dataIndex: 'index', valueType: 'index', width: 64, search: false, fixed: 'left', align: 'center' },
      { title: '单号', dataIndex: 'no', copyable: true, ellipsis: true, fixed: 'left', width: 180 },
      nameCol, typeCol, statusCol, timeCol, timeRangeCol,
      { title: '操作', valueType: 'option', fixed: 'right', width: 120,
        render: (_, record) => [
          h('a', { href: 'javascript:void(0)', key: 'edit' }, '编辑'),
          h('a', { href: 'javascript:void(0)', key: 'delete', style: { color: '#FF4D4F', marginLeft: 12 } }, '删除')
        ] }
    ];
    createRoot(el).render(
      h(ConfigProvider, { locale: zhCN },
        h(ProTable, {
          rowKey: 'no', actionRef, columns,
          search: { labelWidth: 70, span: 6 },
          request: tableRequest,
          rowSelection: { fixed: true, onChange: (keys) => { selectedRowKeys = keys; } },
          tableAlertRender: false,
          pagination: { current: 1, pageSize: 5, showSizeChanger: true, pageSizeOptions: [5, 10, 20] },
          scroll: { x: 1100 },
          dateFormatter: 'string',
          options: false,
          toolBarRender: () => [
            h(Button, { type: 'primary', icon: h(PlusOutlined), key: 'new' }, '新建'),
            h(Button, { key: 'import', icon: h(ImportOutlined) }, '导入'),
            h(Popconfirm, { key: 'delete', title: '确定删除选中的记录吗？', disabled: !selectedRowKeys.length, onConfirm: batchDelete },
              h(Button, { danger: true, icon: h(DeleteOutlined), disabled: !selectedRowKeys.length }, '批量删除'))
          ]
        })));
  });

  // ===== ProTable 简易数据展示 =====
  const simpleEl = document.getElementById('protable-simple-mount');
  if (simpleEl && !simpleEl.dataset.pkInit) {
    simpleEl.dataset.pkInit = '1';
    const columns = [
      { title: '序号', dataIndex: 'index', valueType: 'index', width: 64, search: false, fixed: 'left', align: 'center' },
      { title: '单号', dataIndex: 'no', copyable: true, ellipsis: true, search: false, fixed: 'left', width: 180 },
      Object.assign({}, nameCol, { width: 160 }),
      Object.assign({}, typeCol, { width: 120, search: false }),
      Object.assign({}, statusCol, { width: 120 }),
      Object.assign({}, timeCol, { width: 160 }),
      { title: '操作', valueType: 'option', fixed: 'right', width: 80,
        render: (_, record) => [h('a', { href: 'javascript:void(0)', key: 'detail' }, '详情')] }
    ];
    createRoot(simpleEl).render(
      h(ConfigProvider, { locale: zhCN },
        h(ProTable, {
          rowKey: 'no', columns,
          search: { labelWidth: 70, defaultCollapsed: false, defaultColsNumber: 2, collapseRender: () => false },
          request: tableRequest,
          pagination: { current: 1, pageSize: 5, size: 'default', showSizeChanger: true, pageSizeOptions: [5, 10, 20] },
          scroll: { x: 1100 },
          dateFormatter: 'string',
          options: false,
          toolBarRender: false
        })));
  }

  // ===== 图标：尺寸与颜色规范 =====
  const sizeEl = document.getElementById('icon-size-demo');
  if (sizeEl && !sizeEl.dataset.pkInit) {
    sizeEl.dataset.pkInit = '1';
    const rows = [[14, '14px · 行内说明、表格操作'], [16, '16px · 按钮、输入前缀、菜单'], [20, '20px · 列表项、统计卡'], [24, '24px+ · 空状态、结果页']];
    createRoot(sizeEl).render(h(React.Fragment, null,
      rows.map(([size, text]) => h('div', { className: 'icon-size-item', key: size },
        h('span', { style: { fontSize: size + 'px', display: 'inline-flex' } }, h(AntIcons.SettingOutlined)),
        h('span', null, text)))));
  }

  const colorEl = document.getElementById('icon-color-demo');
  if (colorEl && !colorEl.dataset.pkInit) {
    colorEl.dataset.pkInit = '1';
    const rows = [['var(--text)', '默认／正文'], ['var(--text-secondary)', '次要'], ['var(--text-disabled)', '禁用'],
      ['var(--primary)', '主色（操作/选中）'], ['var(--success)', '成功'], ['var(--warning)', '警告'], ['var(--error)', '错误']];
    createRoot(colorEl).render(h(React.Fragment, null,
      rows.map(([color, text]) => h('span', { className: 'icon-color-item', style: { color }, key: text },
        h(AntIcons.CheckCircleFilled), ' ', text))));
  }

  // ===== FormFields 表单项（8 种字段卡片） =====
  const ffEl = document.getElementById('formfields-mount');
  if (ffEl && !ffEl.dataset.pkInit) {
    ffEl.dataset.pkInit = '1';
    const demo = (title, desc, field) => h('div', { className: 'field-demo' },
      h('h4', { style: { margin: '0 0 4px', fontWeight: 600 } }, title),
      h('p', { style: { margin: '0 0 12px', color: 'var(--text-secondary)' } }, desc),
      h(ProForm, { submitter: false }, field));
    createRoot(ffEl).render(h(ConfigProvider, { locale: zhCN },
      h('div', { className: 'field-grid' },
        demo('Input · 输入框', '单行文本录入，用户最常用的控件。长度、格式用 rules 校验。',
          h(ProFormText, { name: 'ff-input', label: '姓名', placeholder: '请输入姓名', rules: [{ required: true, message: '请输入姓名' }], extra: '2-20 个字符，支持中文' })),
        demo('Select · 下拉选择', '选项较多的单选场景。交互前与输入框同形，选中后展示所选值。',
          h(ProFormSelect, { name: 'ff-select', label: '部门', placeholder: '请选择部门', options: [{ label: '研发部', value: 'rd' }, { label: '产品部', value: 'pd' }, { label: '运营部', value: 'op' }], extra: '单选；选项 5 个以内可平铺为单选框' })),
        demo('DatePicker · 日期选择', '选择日期，默认格式 YYYY-MM-DD。日期范围用 RangePicker。',
          h(ProFormDatePicker, { name: 'ff-date', label: '入职日期', placeholder: '请选择日期', extra: '格式 YYYY-MM-DD' })),
        demo('TimePicker · 时间选择', '选择时间，默认格式 HH:mm:ss。时间段用 TimeRangePicker。',
          h(ProFormTimePicker, { name: 'ff-time', label: '预约时间', placeholder: '请选择时间', extra: '格式 HH:mm:ss' })),
        demo('InputNumber · 数字输入', '通过键盘或步进按钮输入数字，可限定范围。金额、数量场景使用。',
          h(ProFormDigit, { name: 'ff-number', label: '随行人数', min: 1, max: 99, placeholder: '请输入数量', extra: '范围 1-99' })),
        demo('Checkbox · 多选', '在一组选项中多选。选项平铺展示，数量多时用下拉多选。',
          h(ProFormCheckbox.Group, { name: 'ff-checkbox', label: '随行设备', options: ['相机', '三脚架', '无人机'], extra: '可多选，全不选允许' })),
        demo('Radio · 单选', '在一组互斥选项中单选。选项少于 5 个时平铺，多于 5 个用下拉。',
          h(ProFormRadio.Group, { name: 'ff-radio', label: '登记类型', options: [{ label: '个人登记', value: 'person' }, { label: '团体登记', value: 'group' }], extra: '互斥选项；默认选中第一个' })),
        demo('Switch · 开关', '两种状态即时切换，切换后立即生效，无需确认按钮。',
          h(ProFormSwitch, { name: 'ff-switch', label: '需要接送', extra: '切换立即生效' }))
      )));
  }

  // ===== 图标画廊（6 类 × 16 = 96 个，可搜索/分类） =====
  const galleryEl = document.getElementById('icon-gallery');
  if (galleryEl && !galleryEl.dataset.pkInit) {
    galleryEl.dataset.pkInit = '1';
    const groups = [
      ['操作', ['PlusOutlined', 'PlusCircleOutlined', 'EditOutlined', 'FormOutlined', 'DeleteOutlined', 'MinusCircleOutlined', 'CopyOutlined', 'SaveOutlined', 'PrinterOutlined', 'ExportOutlined', 'ImportOutlined', 'UploadOutlined', 'DownloadOutlined', 'PaperClipOutlined', 'SendOutlined', 'ShareAltOutlined']],
      ['状态反馈', ['CheckOutlined', 'CloseOutlined', 'CheckCircleFilled', 'CheckCircleOutlined', 'CloseCircleFilled', 'ExclamationCircleFilled', 'ExclamationCircleOutlined', 'InfoCircleFilled', 'InfoCircleOutlined', 'QuestionCircleOutlined', 'WarningOutlined', 'SyncOutlined', 'LoadingOutlined', 'ClockCircleOutlined', 'HourglassOutlined', 'ThunderboltOutlined']],
      ['导航', ['LeftOutlined', 'RightOutlined', 'UpOutlined', 'DownOutlined', 'ArrowLeftOutlined', 'ArrowRightOutlined', 'ArrowUpOutlined', 'ArrowDownOutlined', 'CaretUpOutlined', 'CaretDownOutlined', 'MenuFoldOutlined', 'MenuUnfoldOutlined', 'HomeOutlined', 'AppstoreOutlined', 'MoreOutlined', 'FullscreenOutlined']],
      ['数据与图表', ['SearchOutlined', 'FilterOutlined', 'SortAscendingOutlined', 'SortDescendingOutlined', 'TableOutlined', 'UnorderedListOutlined', 'OrderedListOutlined', 'LineChartOutlined', 'BarChartOutlined', 'PieChartOutlined', 'DotChartOutlined', 'AreaChartOutlined', 'FundOutlined', 'RiseOutlined', 'FallOutlined', 'DashboardOutlined']],
      ['对象与业务', ['UserOutlined', 'TeamOutlined', 'ProfileOutlined', 'IdcardOutlined', 'ContactsOutlined', 'ShopOutlined', 'ShoppingCartOutlined', 'AccountBookOutlined', 'MoneyCollectOutlined', 'BankOutlined', 'PayCircleOutlined', 'FileTextOutlined', 'FolderOutlined', 'FolderOpenOutlined', 'ContainerOutlined', 'InboxOutlined']],
      ['系统与工具', ['SettingOutlined', 'ToolOutlined', 'ReloadOutlined', 'KeyOutlined', 'LockOutlined', 'UnlockOutlined', 'EyeOutlined', 'EyeInvisibleOutlined', 'BellOutlined', 'MailOutlined', 'PhoneOutlined', 'DatabaseOutlined', 'CloudOutlined', 'ApiOutlined', 'DesktopOutlined', 'BugOutlined']]
    ];
    const all = [];
    groups.forEach(([cat, names]) => names.forEach((name) => all.push({ cat, name })));
    const tabs = ['全部'].concat(groups.map((g) => g[0]));
    function IconGallery() {
      const [cat, setCat] = React.useState('全部');
      const [q, setQ] = React.useState('');
      const kw = q.trim().toLowerCase();
      const list = all.filter((i) => (cat === '全部' || i.cat === cat) && (!kw || i.name.toLowerCase().includes(kw)));
      return h('div', null,
        h('div', { className: 'icon-filter-row' },
          h(Input, { placeholder: '搜索图标', allowClear: true, value: q, onChange: (e) => setQ(e.target.value), style: { maxWidth: 240 } }),
          h('div', { className: 'icon-tabs' },
            tabs.map((t) => h('button', { type: 'button', key: t, className: 'icon-tab' + (t === cat ? ' active' : ''), onClick: () => setCat(t) }, t)))),
        h('div', { className: 'icon-grid' },
          list.map((i) => {
            const Ico = AntIcons[i.name];
            return Ico ? h('div', { className: 'icon-cell', key: i.name, title: i.name },
              h('span', { className: 'icon-cell-glyph' }, h(Ico)),
              h('span', { className: 'icon-cell-name' }, i.name)) : null;
          })));
    }
    createRoot(galleryEl).render(h(ConfigProvider, { locale: zhCN }, h(IconGallery)));
  }

  // ===== ModalForm 弹窗表单 =====
  const modalEl = document.getElementById('modalform-mount');
  if (modalEl && !modalEl.dataset.pkInit) {
    modalEl.dataset.pkInit = '1';
    createRoot(modalEl).render(h(ConfigProvider, { locale: zhCN },
      h(ModalForm, { title: '新建用户', trigger: h(Button, { type: 'primary' }, '点击打开弹窗表单'), onFinish: async () => true },
        h(ProFormText, { name: 'name', label: '姓名', rules: [{ required: true, message: '请输入姓名' }] }),
        h(ProFormSelect, { name: 'role', label: '角色', options: [{ label: '管理员', value: 'admin' }, { label: '运营', value: 'op' }] }))));
  }

  // ===== ProCard 高级卡片 =====
  const procardEl = document.getElementById('procard-mount');
  if (procardEl && !procardEl.dataset.pkInit) {
    procardEl.dataset.pkInit = '1';
    createRoot(procardEl).render(h(ConfigProvider, { locale: zhCN },
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 } },
        h(ProCard, {
          title: '用户认证服务',
          variant: 'outlined',
          extra: h(ProFormGroup, null,
            h(ProFormSwitch, { name: 'Enable', noStyle: true, checkedChildren: '运行中', unCheckedChildren: '已停止' })
          ),
          tooltip: '管理用户认证与授权的核心服务',
          style: { maxWidth: 300 }
        },
          h('div', null, '实例数量：3'),
          h('div', null, 'CPU 占用：45%'),
          h('div', null, '内存占用：1.2 GB')
        ),
        h(ProCard, {
          title: '订单处理中心',
          extra: 'v2.3.1',
          tooltip: '处理全站订单的创建、支付与履约',
          style: { maxWidth: 300 },
          boxShadow: true
        },
          h('div', null, '日均订单：52 万'),
          h('div', null, '平均延迟：23ms'),
          h('div', null, '成功率：99.97%')
        ),
        h(ProCard, {
          title: '支付网关',
          extra: 'v1.8.0',
          tooltip: '对接第三方支付渠道的统一网关',
          style: { maxWidth: 300 },
          size: 'small'
        },
          h('div', null, '微信支付：已接入'),
          h('div', null, '支付宝：已接入'),
          h('div', null, '银联：接入中')
        ))));
  }

  // ===== ProDescriptions 高级描述 =====
  const prodescEl = document.getElementById('prodescriptions-mount');
  if (prodescEl && !prodescEl.dataset.pkInit) {
    prodescEl.dataset.pkInit = '1';
    createRoot(prodescEl).render(h(ConfigProvider, { locale: zhCN },
      h(ProDescriptions, {
        title: '登记详情', column: 2, style: { maxWidth: 760 },
        dataSource: { no: 'REG-2026091201', name: '张伟', type: '个人登记', status: '正常', time: '2026-09-12 11:18' },
        columns: [
          { title: '单号', dataIndex: 'no', copyable: true },
          { title: '姓名', dataIndex: 'name' },
          { title: '类型', dataIndex: 'type', valueType: 'tag' },
          { title: '状态', dataIndex: 'status', valueEnum: { 正常: { text: '正常', status: 'Success' }, 待处理: { text: '待处理', status: 'Warning' }, 异常: { text: '异常', status: 'Error' } } },
          { title: '登记时间', dataIndex: 'time', valueType: 'dateTime' }
        ]
      })));
  }

  // ===== StatisticCard 统计卡片 =====
  const statcardEl = document.getElementById('statisticcard-mount');
  if (statcardEl && !statcardEl.dataset.pkInit) {
    statcardEl.dataset.pkInit = '1';
    createRoot(statcardEl).render(h(ConfigProvider, { locale: zhCN },
      h('div', { style: { display: 'flex', gap: 16, flexWrap: 'wrap' } },
        h(StatisticCard, { statistic: { title: '今日登记', value: 128 } }),
        h(StatisticCard, { statistic: { title: '待处理', value: 36, valueStyle: { color: '#FAAD14' } } }),
        h(StatisticCard, { statistic: { title: '已完成', value: 1024, valueStyle: { color: '#52C41A' } } }),
        h(StatisticCard, { statistic: { title: '异常', value: 3, valueStyle: { color: '#FF4D4F' } } }))));
  }

  // ===== Breadcrumb 面包屑（纯层级展示，不做返回跳转） =====
  const bcEl = document.getElementById('breadcrumb-mount');
  if (bcEl && !bcEl.dataset.pkInit) {
    bcEl.dataset.pkInit = '1';
    createRoot(bcEl).render(h(ConfigProvider, { locale: zhCN },
      h('div', { style: { maxWidth: 760 } },
        h(Breadcrumb, { items: [{ title: '首页' }, { title: '应用中心' }, { title: '应用列表' }, { title: '应用' }] }))));
  }

  // ===== ProSkeleton 骨架屏 =====
  const psEl = document.getElementById('proskeleton-mount');
  if (psEl && !psEl.dataset.pkInit) {
    psEl.dataset.pkInit = '1';
    createRoot(psEl).render(h(ConfigProvider, { locale: zhCN },
      h('div', { style: { maxWidth: 760 } },
        h('h4', { style: { margin: '0 0 8px', fontWeight: 600 } }, 'list · 列表形态'),
        h(ProSkeleton, { type: 'list' }),
        h('h4', { style: { margin: '24px 0 8px', fontWeight: 600 } }, 'descriptions · 描述形态'),
        h(ProSkeleton, { type: 'descriptions' }),
        h('h4', { style: { margin: '24px 0 8px', fontWeight: 600 } }, 'result · 结果形态'),
        h(ProSkeleton, { type: 'result' }))));
  }

  // ===== DrawerForm 抽屉表单 =====
  mountDemo('drawerform-mount', () => h(DrawerForm, {
    title: '编辑登记', width: 420, trigger: h(Button, { type: 'primary' }, '编辑'), onFinish: async () => true
  },
    h(ProFormText, { name: 'name', label: '姓名', rules: [{ required: true, message: '请输入姓名' }] }),
    h(ProFormSelect, { name: 'dept', label: '部门', options: [{ label: '研发部', value: 'rd' }, { label: '产品部', value: 'pd' }] })));

  // ===== 数据展示组件（antd 真实组件） =====
  mountDemo('avatar-mount', () => h('div', { style: { display: 'flex', gap: 24, alignItems: 'center' } },
    h(Avatar, { size: 40, icon: h(AntIcons.UserOutlined) }),
    h(Avatar, { size: 40, style: { background: '#1677FF' } }, '张'),
    h(Avatar.Group, { max: { count: 3, style: { color: '#1677FF', backgroundColor: '#E6F4FF' } } },
      h(Avatar, { style: { background: '#1677FF' } }, '张'),
      h(Avatar, { style: { background: '#52C41A' } }, '李'),
      h(Avatar, { style: { background: '#FAAD14' } }, '王'),
      h(Avatar, { style: { background: '#722ED1' } }, '赵'))));

  mountDemo('badge-mount', () => h('div', { style: { display: 'flex', gap: 32, alignItems: 'center' } },
    h(Badge, { count: 5 }, h(Avatar, { shape: 'square', icon: h(AntIcons.BellOutlined) })),
    h(Badge, { count: 128, overflowCount: 99, color: '#1677FF' }, h(Avatar, { shape: 'square', icon: h(AntIcons.MailOutlined) })),
    h(Badge, { status: 'success', text: '正常' }),
    h(Badge, { status: 'warning', text: '待处理' }),
    h(Badge, { status: 'error', text: '异常' }),
    h(Badge, { status: 'default', text: '已停用' })));

  mountDemo('descriptions-mount', () => h(Descriptions, {
    title: '登记详情', column: 2, style: { maxWidth: 560 },
    items: [
      { key: 'no', label: '单号', children: 'REG-2026091201' },
      { key: 'name', label: '姓名', children: '张伟' },
      { key: 'type', label: '类型', children: h(Tag, null, '个人登记') },
      { key: 'status', label: '状态', children: h(Badge, { status: 'success', text: '正常' }) },
      { key: 'time', label: '登记时间', children: '2026-09-12 11:18' }
    ]
  }));

  mountDemo('empty-mount', () => h(Empty, { description: '暂无数据' }));

  mountDemo('popover-mount', () => h(Popover, {
    title: '登记说明',
    content: h('div', { style: { maxWidth: 240 } }, '个人登记适用于单人访客；团体登记需填写领队与人数。'),
    trigger: 'click'
  }, h(Button, null, '点击查看气泡卡片')));

  mountDemo('segmented-mount', () => h(Segmented, { options: ['列表', '卡片', '看板'], defaultValue: '列表' }));

  mountDemo('statistic-mount', () => h('div', { style: { display: 'flex', gap: 48, flexWrap: 'wrap' } },
    h(Statistic, { title: '今日登记', value: 128 }),
    h(Statistic, { title: '待处理', value: 36, valueStyle: { color: '#FAAD14' } }),
    h(Statistic, { title: '已完成', value: 1024, valueStyle: { color: '#52C41A' } }),
    h(Statistic, { title: '异常率', value: 2.3, precision: 1, suffix: '%', valueStyle: { color: '#FF4D4F' } })));

  mountDemo('timeline-mount', () => h(Timeline, { style: { maxWidth: 480 }, items: [
    { color: 'green', children: '提交申请 · 张伟 · 2026-09-12 09:40' },
    { color: 'blue', children: '经理审批通过 · 李娜 · 2026-09-12 10:15' },
    { color: 'gray', children: '等待财务复核 · 预计 09-13 完成' }
  ] }));

  mountDemo('tooltip-mount', () => h('div', { style: { display: 'flex', gap: 24, alignItems: 'center' } },
    h(Tooltip, { title: '保存后立即生效' }, h(Button, { type: 'primary' }, '保存')),
    h(Tooltip, { title: '仅仓库管理员可用' }, h(Button, { disabled: true }, '调整库存')),
    h(Tooltip, { title: '查看登记详情' }, h(AntIcons.QuestionCircleOutlined, { style: { fontSize: 16, color: 'var(--text-secondary)' } }))));

  function TourDemo() {
    const ref1 = React.useRef(null);
    const ref2 = React.useRef(null);
    const [open, setOpen] = React.useState(false);
    return h('div', { style: { maxWidth: 560 } },
      h('div', { style: { display: 'flex', gap: 16, marginBottom: 16 } },
        h(Button, { ref: ref1, type: 'primary' }, '新建登记'),
        h(Button, { ref: ref2 }, '导出')),
      h(Tour, { open, onClose: () => setOpen(false), steps: [
        { title: '新建登记', description: '从这里开始创建一条新的登记记录。', target: () => ref1.current },
        { title: '导出数据', description: '把当前列表导出为 Excel 交给同事。', target: () => ref2.current }
      ] }),
      h(Button, { type: 'link', onClick: () => setOpen(true) }, '点击开始漫游式引导'));
  }
  mountDemo('tour-mount', () => h(TourDemo));

  mountDemo('tree-mount', () => h(Tree, {
    checkable: true, defaultExpandAll: true, defaultCheckedKeys: ['rd-fe'], style: { maxWidth: 320 },
    treeData: [
      { title: '研发部', key: 'rd', children: [{ title: '前端组', key: 'rd-fe' }, { title: '后端组', key: 'rd-be' }] },
      { title: '产品部', key: 'pd', children: [{ title: '交互组', key: 'pd-ux' }] },
      { title: '运营部', key: 'op' }
    ]
  }));

  // ===== 反馈组件 =====
  function DrawerDemo() {
    const [open, setOpen] = React.useState(false);
    return h('div', null,
      h(Button, { type: 'primary', onClick: () => setOpen(true) }, '打开抽屉'),
      h(Drawer, { title: '登记详情', width: 380, open, onClose: () => setOpen(false) },
        h('p', null, '抽屉从右侧滑入，承载局部任务或补充信息；关闭后回到列表上下文。')));
  }
  mountDemo('drawer-mount', () => h(DrawerDemo));

  function MessageDemo() {
    const { message } = App.useApp();
    return h('div', { style: { display: 'flex', gap: 12, flexWrap: 'wrap' } },
      h(Button, { onClick: () => message.success('提交成功') }, '成功提示'),
      h(Button, { onClick: () => message.warning('请先补全必填项') }, '警告提示'),
      h(Button, { onClick: () => message.error('网络异常，请重试') }, '错误提示'));
  }
  mountDemo('message-mount', () => h(App, null, h(MessageDemo)));

  function NotificationDemo() {
    const { notification } = App.useApp();
    return h('div', { style: { display: 'flex', gap: 12, flexWrap: 'wrap' } },
      h(Button, { type: 'primary', onClick: () => notification.success({ message: '审批通过', description: '张伟的登记申请已通过，等待财务复核。' }) }, '成功通知'),
      h(Button, { onClick: () => notification.info({ message: '新的待办', description: '有 3 条登记等待你处理。' }) }, '信息通知'));
  }
  mountDemo('notification-mount', () => h(App, null, h(NotificationDemo)));

  mountDemo('popconfirm-mount', () => h('div', { style: { display: 'flex', gap: 12 } },
    h(Popconfirm, { title: '确定删除该记录吗？', okText: '删除', cancelText: '取消', okButtonProps: { danger: true } },
      h(Button, { danger: true }, '删除')),
    h(Popconfirm, { title: '确认提交？', okText: '提交', cancelText: '取消' },
      h(Button, { type: 'primary' }, '提交'))));

  mountDemo('progress-mount', () => h('div', { style: { maxWidth: 480 } },
    h(Progress, { percent: 60 }),
    h(Progress, { percent: 75, status: 'active' }),
    h(Progress, { percent: 30, status: 'exception' }),
    h(Progress, { type: 'circle', percent: 75, style: { marginTop: 16 } })));

  mountDemo('result-mount', () => h(Result, {
    status: 'success', title: '提交成功',
    subTitle: '登记编号 REG-2026091201，可在列表中查看进度。',
    extra: [h(Button, { type: 'primary', key: 'list' }, '查看列表'), h(Button, { key: 'home' }, '返回首页')]
  }));

  mountDemo('spin-mount', () => h('div', { style: { maxWidth: 480 } },
    h(Spin, { tip: '加载中…' },
      h('div', { style: { padding: 32, border: '1px solid var(--outline-variant)', borderRadius: 8, color: 'var(--text-secondary)' } }, '内容区域加载中')),
    h('div', { style: { marginTop: 16, color: 'var(--text-secondary)' } },
      h(Spin, { size: 'small' }), ' 小尺寸用于局部加载')));

  mountDemo('watermark-mount', () => h(Watermark, { content: 'Pkuse Design', fontColor: 'rgba(0, 0, 0, 0.08)' },
    h('div', { style: { height: 200, border: '1px solid var(--outline-variant)', borderRadius: 8, display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' } }, '被水印覆盖的内容区域')));

  mountDemo('alert-mount', () => h('div', { style: { maxWidth: 560 } },
    h(Alert, { type: 'success', showIcon: true, message: '成功提示', description: '操作已完成，数据已保存。' }),
    h(Alert, { type: 'info', showIcon: true, message: '信息提示', description: '这是一条常规信息。', style: { marginTop: 12 } }),
    h(Alert, { type: 'warning', showIcon: true, message: '警告提示', description: '请检查填写内容。', style: { marginTop: 12 } }),
    h(Alert, { type: 'error', showIcon: true, message: '错误提示', description: '提交失败，请稍后重试。', closable: true, style: { marginTop: 12 } })));

  // ===== 其他组件 =====
  mountDemo('affix-mount', () => h('div', { style: { maxWidth: 560 } },
    h(Affix, { offsetTop: 8 },
      h('div', { style: { display: 'flex', gap: 8, padding: 8, background: '#fff', border: '1px solid var(--outline-variant)', borderRadius: 8 } },
        h(Button, { type: 'primary', size: 'small' }, '批量盘点'),
        h(Button, { size: 'small' }, '导出'),
        h(Button, { size: 'small' }, '打印标签'))),
    h('p', { style: { marginTop: 16, color: 'var(--text-secondary)' } }, '向下滚动页面时，操作栏将固定在视口顶部。')));

  function AppDemo() {
    const { modal, message } = App.useApp();
    return h('div', { style: { display: 'flex', gap: 12, flexWrap: 'wrap' } },
      h(Button, { type: 'primary', onClick: () => modal.confirm({ title: '确认提交？', content: '提交后不可撤销。', okText: '提交', cancelText: '取消' }) }, '弹确认框（App.modal）'),
      h(Button, { onClick: () => message.success('操作成功') }, '全局提示（App.message）'));
  }
  mountDemo('app-mount', () => h(App, null, h(AppDemo)));

  mountDemo('borderbeam-mount', () => h('div', { style: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 } },
    h(BorderBeam, { count: 3 },
      h(Card, { title: '多光束', style: { width: '100%' } },
        h('div', null, '设置 count 可在容器边框上均匀分布多条光束。'))),
    h(BorderBeam, { count: 2 },
      h(Card, { title: '多光束', style: { width: '100%' } },
        h('div', null, '设置 count 可在容器边框上均匀分布多条光束。')))));

  mountDemo('button-mount', () => h('div', { className: 'btn-row' },
    h(Button, { type: 'primary' }, '主按钮'),
    h(Button, null, '次按钮'),
    h(Button, { variant: 'dashed' }, '虚线按钮'),
    h(Button, { type: 'text' }, '文字按钮'),
    h(Button, { type: 'link' }, '链接按钮'),
    h(Button, { danger: true, type: 'primary' }, '危险按钮'),
    h(Button, { disabled: true }, '禁用按钮')));

  // ===== 新建/编辑表单 操作按钮（真实 antd Button，点击特效与组件一致） =====
  const backActionsMount = document.getElementById('back-actions-mount');
  if (backActionsMount && !backActionsMount.dataset.pkInit) {
    backActionsMount.dataset.pkInit = '1';
    createRoot(backActionsMount).render(
      h(ConfigProvider, { locale: zhCN },
        h('div', { style: { display: 'flex', gap: 8 } },
          h(Button, { onClick: () => { if (window.saveDraft) window.saveDraft(); } }, '暂 存'),
          h(Button, { type: 'primary', onClick: () => { if (window.submitEntry) window.submitEntry(); } }, '提 交'),
          h(Button, { onClick: () => { if (window.resetEntry) window.resetEntry(); } }, '重 置'))));
  }

  // ===== 新建/编辑表单 表单主体（ProForm，组件与交互能力和复杂数据展示同源） =====
  // 版式参考「运营管理平台」手工录入表单页：分组标题 + 两列栅格（栅格由 theme.css 的 .frm 控制），标签 84px 右对齐
  const sceneFormMount = document.getElementById('scene-form-mount');
  if (sceneFormMount && !sceneFormMount.dataset.pkInit) {
    sceneFormMount.dataset.pkInit = '1';
    const sceneFormRef = React.createRef();
    createRoot(sceneFormMount).render(
      h(ConfigProvider, { locale: zhCN },
          h(ProForm, {
            className: 'frm',
            formRef: sceneFormRef,
            layout: 'horizontal',
            colon: false,
            labelCol: { flex: '0 0 84px' },
          wrapperCol: { flex: '1 1 0', minWidth: 0 },
          submitter: false,
          onFinish: async (values) => {
            if (window.showToast) window.showToast('提交成功：' + values.name + ' · ' + (values.regType || '个人登记'));
            if (sceneFormRef.current) sceneFormRef.current.resetFields();
          }
        },
          h('div', { className: 'sect-title' }, '基础信息'),
          h(ProFormText, { name: 'name', label: '姓名', placeholder: '请输入姓名', fieldProps: { allowClear: true, maxLength: 20 }, rules: [{ required: true, message: '请输入姓名' }] }),
          h(ProFormText, { name: 'phone', label: '手机号', placeholder: '请输入11位手机号', fieldProps: { allowClear: true, maxLength: 11 }, rules: [{ required: true, message: '请输入手机号' }, { pattern: /^1\d{10}$/, message: '请输入正确的11位手机号' }] }),
          h(ProFormSelect, { name: 'dept', label: '部门', placeholder: '请选择部门', fieldProps: { allowClear: true }, options: [{ label: '研发部', value: '研发部' }, { label: '产品部', value: '产品部' }, { label: '运营部', value: '运营部' }] }),
          h(ProFormRadio.Group, { name: 'regType', label: '登记类型', initialValue: '个人登记', options: [{ label: '个人登记', value: '个人登记' }, { label: '团体登记', value: '团体登记' }] }),
          h('div', { className: 'sect-title' }, '登记信息'),
          h(ProFormDatePicker, { name: 'entryDate', label: '入职日期', placeholder: '请选择日期', fieldProps: { style: { width: '100%' } } }),
          h(ProFormDigit, { name: 'companions', label: '随行人数', initialValue: 1, extra: '可选 · 默认 1 人，范围 1–99', fieldProps: { min: 1, max: 99, precision: 0 } }),
          h(ProFormSwitch, { name: 'pickup', label: '需要接送' }),
          // 复选框组的选项必须带 value（组件内部按 value 建映射，缺省会导致整组不显示）
          h(ProFormCheckbox.Group, { name: 'devices', label: '随行设备', options: [{ label: '相机', value: '相机' }, { label: '三脚架', value: '三脚架' }, { label: '无人机', value: '无人机' }] }),
          h(ProFormRate, { name: 'serviceRate', label: '服务评分' }),
          h(ProFormSlider, { name: 'weight', label: '物品重量', min: 0, max: 30, extra: '可选 · 单位 kg，范围 0–30' }),
          h('div', { className: 'sect-title' }, '辅助信息'),
          h('div', { className: 'span-2' },
            h(ProFormTextArea, { name: 'remark', label: '备注', placeholder: '选填，补充说明信息', fieldProps: { rows: 2, allowClear: true } })),
          h('div', { className: 'span-2' },
            h(ProFormUploadDragger, { name: 'attachment', max: 1, fieldProps: { beforeUpload: () => false } })))));
    setTimeout(function () {
      const push = function () {
        if (window.setSceneFormRef) { window.setSceneFormRef(sceneFormRef); } else { setTimeout(push, 50); }
      };
      push();
    }, 0);
  }

  // ===== 新建/编辑表单 面包屑（层级位置展示，不做返回链接；样式对齐 breadcrumb style-class demo） =====
  const sceneBreadcrumbMount = document.getElementById('scene-breadcrumb-mount');
  if (sceneBreadcrumbMount && !sceneBreadcrumbMount.dataset.pkInit) {
    sceneBreadcrumbMount.dataset.pkInit = '1';
    createRoot(sceneBreadcrumbMount).render(
      h(ConfigProvider, { locale: zhCN },
        h(Breadcrumb, {
          items: [{ title: '新建表单' }],
          styles: {
            root: { padding: 0 },
            item: { color: '#1890ff' },
            separator: { color: 'rgba(0, 0, 0, 0.45)' }
          }
        })));
  }

  // ===== 首页模版（页面模版 › 首页，对应 skill 的 references/case/home-page.md）=====
  // 首页不渲染侧边菜单、主显示区通栏；内容自上而下：数据概览 → 待办事项 + 快捷入口 → 近期动态 + 通知公告
  if (document.body.classList.contains('scene-home')) {
    const mountHome = (id, node) => {
      const el = document.getElementById(id);
      if (!el || el.dataset.pkInit) return;
      el.dataset.pkInit = '1';
      createRoot(el).render(h(ConfigProvider, { locale: zhCN }, node));
    };
    const stats = [
      { key: 'today', title: '今日登记', value: 128 },
      { key: 'pending', title: '待处理', value: 36, color: '#FAAD14' },
      { key: 'done', title: '已完成', value: 1024, color: '#52C41A' },
      { key: 'error', title: '异常', value: 3, color: '#FF4D4F' }
    ];
    mountHome('home-stats-mount', stats.map((s) =>
      h('section', { className: 'home-card', key: s.key },
        h(Statistic, { title: s.title, value: s.value, valueStyle: s.color ? { color: s.color } : undefined }))));

    // 待办取列表页演示数据里未完结的登记，按时间倒序；「处理」进入表单页模版
    const STATUS_COLOR = { 待处理: 'warning', 异常: 'error', 正常: 'success' };
    const todos = data.filter((r) => r.status !== '正常').sort((a, b) => b.time.localeCompare(a.time));
    mountHome('home-todo-mount', h(List, { dataSource: todos, rowKey: 'no',
      renderItem: (r) => h(List.Item, { key: r.no,
        actions: [h('a', { href: 'scene-entry.html', key: 'handle' }, '处理')] },
        h('div', { className: 'home-todo-item' }, [
          h('span', { className: 'home-todo-name', key: 'name' }, r.name),
          h(Tag, { key: 'type', color: r.type === '团体登记' ? 'blue' : 'default' }, r.type),
          h(Tag, { key: 'status', color: STATUS_COLOR[r.status] }, r.status),
          h('span', { className: 'home-item-time', key: 'time' }, r.time)
        ])) }));

    // 快捷入口只放真实可达的页面：表单页模版、列表页模版
    const quickLinks = [
      { label: '新建登记', href: 'scene-entry.html', icon: 'FormOutlined' },
      { label: '登记列表', href: 'scene-display.html', icon: 'TableOutlined' }
    ];
    mountHome('home-quick-mount', h('div', { className: 'home-quick' }, quickLinks.map((q) =>
      h('a', { className: 'home-quick-item', href: q.href, key: q.href }, [h(AntIcons[q.icon], { key: 'icon' }), h('span', { key: 'text' }, q.label)]))));

    const activities = [
      { time: '2026-09-12 11:18', text: '张伟 提交了「个人登记」REG-2026091201' },
      { time: '2026-09-12 09:40', text: '李娜 提交了「团体登记」REG-2026091202，等待处理' },
      { time: '2026-09-11 16:22', text: '王强 的登记审核通过' },
      { time: '2026-09-11 15:05', text: '赵敏 的登记被标记为异常' },
      { time: '2026-09-10 17:48', text: '陈静 导出了 9 月登记数据' }
    ];
    mountHome('home-activity-mount', h(Timeline, { items: activities.map((a) => ({ key: a.time, children: h('div', null, [
      h('div', { key: 'text' }, a.text), h('div', { className: 'home-item-time', key: 'time' }, a.time)
    ]) })) }));

    const notices = [
      { title: '关于开展 2026 年度登记数据质量核查的通知', date: '2026-09-10' },
      { title: '系统维护公告：9 月 14 日 22:00–23:00 暂停服务', date: '2026-09-08' },
      { title: '登记表单新增「联系方式」字段的填写说明', date: '2026-09-01' }
    ];
    mountHome('home-notices-mount', notices.map((n) =>
      h('div', { className: 'home-notice-item', key: n.title }, [
        h('span', { className: 'home-notice-title' }, n.title),
        h('span', { className: 'home-item-time' }, n.date)
      ])));
  }

  // ===== 应用框架模版（页面模版 › 应用框架）：顶栏可切换，侧边菜单随当前模块变化 =====
  // 选中业务模块：侧边菜单显示该模块的菜单；选中「首页」：不渲染侧边菜单，主显示区通栏（body.is-home）
  if (document.body.classList.contains('scene-frame')) {
    const frame = { nav: FRAME_MODULES[0].label, menu: {} };
    const emitFrame = () => document.dispatchEvent(new CustomEvent('pkframechange'));
    function useFrame() {
      const [, force] = React.useState(0);
      React.useEffect(() => {
        const onChange = () => force((n) => n + 1);
        document.addEventListener('pkframechange', onChange);
        return () => document.removeEventListener('pkframechange', onChange);
      }, []);
      return frame;
    }
    const currentMenu = (f) => f.menu[f.nav] || FRAME_MODULES.find((m) => m.label === f.nav).items[0].label;
    function FrameNav() {
      const f = useFrame();
      React.useEffect(() => {
        document.body.classList.toggle('is-home', f.nav === FRAME_HOME);
      }, [f.nav]);
      return h('nav', null, [FRAME_HOME].concat(FRAME_MODULES.map((m) => m.label)).map((label) =>
        h('span', { className: 'nav-item' + (f.nav === label ? ' on' : ''), key: label,
          onClick: () => { f.nav = label; emitFrame(); } }, label)));
    }
    function FrameSider() {
      const f = useFrame();
      const mod = FRAME_MODULES.find((m) => m.label === f.nav);
      if (!mod) return null;
      const cur = currentMenu(f);
      return h('nav', null, mod.items.map((it) =>
        h('a', { className: 'af-menu-item' + (cur === it.label ? ' on' : ''), key: it.label, title: it.label,
          href: 'javascript:void(0)', onClick: (e) => { e.preventDefault(); f.menu[mod.label] = it.label; emitFrame(); } },
          [h(AntIcons[it.icon], { key: 'icon' }), h('span', { key: 'text' }, it.label)])));
    }
    const mountFrame = (id, node) => {
      const el = document.getElementById(id);
      if (!el || el.dataset.pkInit) return;
      el.dataset.pkInit = '1';
      createRoot(el).render(h(ConfigProvider, { locale: zhCN }, node));
    };
    mountFrame('app-nav-mount', h(FrameNav));
    mountFrame('af-sider-menu-mount', h(FrameSider));
  }

  // ===== 应用框架：顶栏右侧操作区——AI 助手、帮助、通知（带小圆点）、用户（头像 + 用户名 + 下拉箭头） =====
  // 图标与组件取 Ant Design；尺寸、间距与悬停样式在 theme.css 的 .lm-actions 一组，规则见 references/case/app-frame.md。
  // antd 没有同形状的两枚图标按产品截图内联 SVG：AI 助手是四角星 + 右下角小实心星（OpenAIOutlined 是花结标），
  // 下拉箭头是 45° 细线 chevron（DownOutlined 的夹角更深）
  const SparkleIcon = () => h('svg', { className: 'af-icon', viewBox: '0 0 18 18', 'aria-hidden': 'true', focusable: 'false' }, [
    h('path', { key: 'star', d: 'M8.71 1.08C11.4 7.5 8.71 4.51 14.95 7.5C11.4 7.5 8.71 10.49 8.71 13.92C6.02 7.5 8.71 10.49 2.47 7.5C6.02 7.5 8.71 4.51 8.71 1.08Z',
      fill: 'none', stroke: 'currentColor', strokeWidth: 1.1 }),
    h('path', { key: 'spark', d: 'M14.92 11.28Q15.39 13.71 17.98 14.34Q15.39 14.97 14.92 17.4Q14.45 14.97 11.86 14.34Q14.45 13.71 14.92 11.28Z', fill: 'currentColor' })
  ]);
  const CaretDownIcon = () => h('svg', { className: 'af-icon af-icon-caret', viewBox: '0 0 16 16', 'aria-hidden': 'true', focusable: 'false' },
    h('path', { d: 'M4.25 6 8 9.6 11.75 6', fill: 'none', stroke: 'currentColor', strokeWidth: 1, strokeLinecap: 'round', strokeLinejoin: 'round' }));
  const appActionsMount = document.getElementById('app-actions-mount');
  if (appActionsMount && !appActionsMount.dataset.pkInit) {
    appActionsMount.dataset.pkInit = '1';
    // 通知小圆点：4px 圆点 + 2px 白边（antd 默认 6px + 1px），走 Badge 的组件 Token
    const actionTheme = { components: { Badge: { dotSize: 4, badgeShadowSize: 2 } } };
    createRoot(appActionsMount).render(h(ConfigProvider, { locale: zhCN, theme: actionTheme }, h(React.Fragment, null,
      h('span', { className: 'lm-action', key: 'ai' }, h(SparkleIcon)),
      h('span', { className: 'lm-action', key: 'help' }, h(AntIcons.QuestionCircleOutlined)),
      h('span', { className: 'lm-action', key: 'notice' },
        h(Badge, { dot: true, color: 'var(--primary)', offset: [-1, 1] }, h(AntIcons.BellOutlined))),
      h('span', { className: 'lm-action lm-action-user', key: 'user' },
        h(Avatar, { size: 32, style: { background: 'rgba(22, 119, 255, 0.02)', color: 'var(--primary)', fontSize: 16, fontWeight: 500 } }, '张'),
        h('span', { className: 'af-user-name' }, '张三'),
        h(CaretDownIcon)))));
  }

  // ===== 应用框架：侧边菜单收起 / 展开（带侧边菜单的模版页通用） =====
  // 按钮骑在侧边菜单右缘（样式在 theme.css 的 .af-sider-toggle）。收起状态写在 body 的 is-sider-collapsed 上，
  // 宽度、菜单项、尺寸标注的收起样式都由这个类驱动；状态只在当前页面内保持（切换一级导航不丢），刷新后恢复展开。
  (() => {
    const sider = document.querySelector('.af-sider');
    if (!sider || sider.querySelector('.af-sider-toggle-host')) return;
    const host = document.createElement('div');
    host.className = 'af-sider-toggle-host';
    sider.appendChild(host);
    // 45° 细线 chevron，与顶栏用户名的下拉箭头同一套线宽；方向靠 CSS 旋转
    const ThinCaretLeft = () => h('svg', { className: 'af-icon', viewBox: '0 0 16 16', 'aria-hidden': 'true', focusable: 'false' },
      h('path', { d: 'M9.75 4.25 6 8 9.75 11.75', fill: 'none', stroke: 'currentColor', strokeWidth: 1, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    function SiderToggle() {
      const [collapsed, setCollapsed] = React.useState(false);
      React.useEffect(() => {
        document.body.classList.toggle('is-sider-collapsed', collapsed);
      }, [collapsed]);
      return h('button', {
        type: 'button', className: 'af-sider-toggle', 'aria-expanded': !collapsed, title: collapsed ? '展开侧边菜单' : '收起侧边菜单',
        'aria-label': collapsed ? '展开侧边菜单' : '收起侧边菜单', onClick: () => setCollapsed((v) => !v)
      }, h(ThinCaretLeft));
    }
    createRoot(host).render(h(SiderToggle));
  })();

  // ===== 报表模版（页面模版 › 报表）：查询卡片 + 报表卡片（分组表头、合计行、导出 / 打印） =====
  // 演示数据按查询条件确定地生成：同一个条件结果不变，条件变化时数字跟着变
  const UNITS = ['东城区执法支队', '西城区执法支队', '朝阳区执法支队', '海淀区执法支队', '丰台区执法支队', '石景山区执法支队', '通州区执法支队', '市局直属支队'];
  const CATEGORIES = ['举报线索', '巡查发现', '上级交办', '部门移送', '媒体曝光'];
  const CATEGORY_SHARE = [0.36, 0.28, 0.18, 0.12, 0.06];
  const REPORT_BASE = [186, 204, 232, 198, 146, 118, 174, 95];
  const hash = (s) => { let n = 5381; for (let i = 0; i < s.length; i += 1) n = ((n * 33) ^ s.charCodeAt(i)) >>> 0; return n; };
  const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) : '0.0') + '%';
  const filterOptions = (all, list) => [all].concat(list).map((v) => ({ value: v, label: v }));
  const REPORT_FIELDS = [['total', '线索总数'], ['accepted', '已受理'], ['pending', '待受理'], ['done', '已办结'], ['inProgress', '办理中'], ['overdue', '超期未办']];
  const withRates = (r) => Object.assign({}, r, { doneRate: pct(r.done, r.total), onTimeRate: pct(r.onTime, r.done) });
  const sumRows = (rows) => rows.reduce((s, r) => ({
    total: s.total + r.total, accepted: s.accepted + r.accepted, pending: s.pending + r.pending, done: s.done + r.done,
    inProgress: s.inProgress + r.inProgress, overdue: s.overdue + r.overdue, onTime: s.onTime + r.onTime
  }), { total: 0, accepted: 0, pending: 0, done: 0, inProgress: 0, overdue: 0, onTime: 0 });
  const reportCells = (r) => REPORT_FIELDS.map(([k]) => r[k]).concat([r.doneRate, r.onTimeRate]);
  const reportRows = (q) => {
    const share = q.category === '全部类别' ? 1 : CATEGORY_SHARE[CATEGORIES.indexOf(q.category)];
    return UNITS.map((unit, i) => ({ unit, i }))
      .filter(({ unit }) => q.unit === '全部单位' || unit === q.unit)
      .map(({ unit, i }) => {
        const rnd = (k) => (hash(q.period + q.category + ':' + i + ':' + k) % 1000) / 1000 - 0.5;
        const total = Math.max(1, Math.round(REPORT_BASE[i] * share * (1 + rnd(0) * 0.2)));
        const pending = Math.round(total * (0.04 + Math.abs(rnd(1)) * 0.04));
        const inProgress = Math.round(total * (0.12 + rnd(2) * 0.06));
        const overdue = Math.round(total * (0.02 + Math.abs(rnd(3)) * 0.02));
        const done = total - pending - inProgress - overdue;
        const onTime = Math.round(done * (0.905 + rnd(4) * 0.04));
        return { unit, total, accepted: total - pending, pending, done, inProgress, overdue, onTime };
      });
  };
  const reportMount = document.getElementById('report-mount');
  if (reportMount && !reportMount.dataset.pkInit) {
    reportMount.dataset.pkInit = '1';
    const DEFAULT_QUERY = { period: '2026-11', unit: '全部单位', category: '全部类别' };
    const numCol = (title, dataIndex, width) => ({ title, dataIndex, width, align: 'right' });
    const columns = [
      { title: '办理单位', dataIndex: 'unit', width: 160, fixed: 'left' },
      numCol('线索总数', 'total', 96),
      { title: '受理情况', children: [numCol('已受理', 'accepted', 96), numCol('待受理', 'pending', 96)] },
      { title: '办理情况', children: [numCol('已办结', 'done', 96), numCol('办理中', 'inProgress', 96), numCol('超期未办', 'overdue', 96)] },
      numCol('办结率', 'doneRate', 96), numCol('按期办结率', 'onTimeRate', 112)
    ];
    function ReportPage() {
      const [form] = Form.useForm();
      const [query, setQuery] = React.useState(DEFAULT_QUERY);
      const rows = reportRows(query).map(withRates);
      const total = withRates(sumRows(rows));
      // 导出当前查询条件下的全部行列（含合计）为 CSV
      const exportCsv = () => {
        const head = ['办理单位'].concat(REPORT_FIELDS.map(([, title]) => title), ['办结率', '按期办结率']);
        const csv = '\ufeff' + [head.join(',')].concat(rows.map((r) => [r.unit].concat(reportCells(r)).join(',')), [['合计'].concat(reportCells(total)).join(',')]).join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = '线索办理情况统计表_' + query.period + '.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      };
      return h('div', { className: 'page-cards' }, [
        // 查询卡片：写法同列表页（标签 + 控件，4 列网格，按钮在最右一格）
        h('section', { className: 'page-card report-query', key: 'query' },
          h(Form, { form, className: 'query-grid', labelAlign: 'right', labelCol: { flex: '78px' }, wrapperCol: { flex: 'auto' },
            initialValues: { period: dayjs(DEFAULT_QUERY.period + '-01'), unit: DEFAULT_QUERY.unit, category: DEFAULT_QUERY.category },
            onFinish: (v) => setQuery({ period: dayjs(v.period).format('YYYY-MM'), unit: v.unit, category: v.category }) }, [
            h(Form.Item, { name: 'period', label: '统计周期', key: 'period' }, h(DatePicker, { picker: 'month', allowClear: false })),
            h(Form.Item, { name: 'unit', label: '办理单位', key: 'unit' }, h(Select, { options: filterOptions('全部单位', UNITS) })),
            h(Form.Item, { name: 'category', label: '线索类别', key: 'category' }, h(Select, { options: filterOptions('全部类别', CATEGORIES) })),
            h('div', { className: 'query-actions', key: 'actions' }, [
              h(Button, { key: 'reset', onClick: () => { form.resetFields(); setQuery(DEFAULT_QUERY); } }, '重置'),
              h(Button, { key: 'submit', type: 'primary', htmlType: 'submit' }, '查询')
            ])
          ])),
        // 报表卡片：报表名 + 数据说明在左，打印 / 导出在右；表格分组表头、底部合计
        h('section', { className: 'page-card report-card', key: 'report' }, [
          h('div', { className: 'report-head', key: 'head' }, [
            h('div', { key: 'title' }, [
              h('div', { className: 'page-card-title', key: 'name' }, '线索办理情况统计表'),
              h('div', { className: 'report-sub', key: 'sub' }, '数据截至 ' + query.period.replace('-', ' 年 ') + ' 月末 · 单位：件')
            ]),
            h(Space, { key: 'actions' }, [
              h(Button, { icon: h(AntIcons.PrinterOutlined), onClick: () => window.print() }, '打印'),
              h(Button, { icon: h(AntIcons.DownloadOutlined), onClick: exportCsv }, '导出')
            ])
          ]),
          h(Table, { key: 'table', className: 'report-table', rowKey: 'unit', columns, dataSource: rows,
            size: 'middle', bordered: true, pagination: false, scroll: { x: 944 },
            // 合计行是表尾的普通一行：页面滚动时不需要固定（antd 的 fixed 合计只在表头固定时生效）
            summary: () => h(Table.Summary, null,
              h(Table.Summary.Row, null, [h(Table.Summary.Cell, { key: 'unit', index: 0 }, '合计')]
                .concat(reportCells(total).map((v, i) => h(Table.Summary.Cell, { key: 'c' + i, index: i + 1 }, v))))) })
        ])
      ]);
    }
    createRoot(reportMount).render(h(ConfigProvider, { locale: zhCN }, h(ReportPage)));
  }

  // ===== 统计模版（页面模版 › 统计）：筛选行 + 指标卡 + 图表区 =====
  // 图表是按 antd 风格手画的示意（内联 SVG），不是真实图表库；图表库定下来后替换，布局与样式规则不变
  const statsMount = document.getElementById('stats-mount');
  if (statsMount && !statsMount.dataset.pkInit) {
    statsMount.dataset.pkInit = '1';
    const PALETTE = ['#1677FF', '#13C2C2', '#52C41A', '#FA8C16', '#722ED1'];
    const GRID_COLOR = '#F0F0F0';
    const TODAY = dayjs('2026-12-04');
    const SOURCES = ['12345 热线', '来信来访', '网络平台', '上级交办', '现场巡查'];
    const SOURCE_BASE = [520, 268, 301, 176, 88];
    const CATEGORY_BASE = [486, 378, 244, 164, 81];
    const DURATION_LABELS = ['≤3 天', '3–7 天', '7–15 天', '15–30 天', '>30 天'];
    const RANGES = {
      '近7日': { n: 7, base: 44, total: 321, label: (i) => TODAY.subtract(6 - i, 'day').format('MM-DD') },
      '近30日': { n: 30, base: 44, total: 1353, label: (i) => TODAY.subtract(29 - i, 'day').format('MM-DD') },
      '本季度': { n: 9, base: 305, total: 3864, label: (i) => '第 ' + (i + 1) + ' 周' },
      '本年度': { n: 12, base: 1300, total: 15642, label: (i) => (i + 1) + ' 月' }
    };
    // 演示数据按筛选条件确定地生成：同一个条件结果不变，条件变化时指标卡与图表一起变
    const statsData = (range, unit, category) => {
      const cfg = RANGES[range];
      const rnd = (s) => (hash(range + unit + category + s) % 1000) / 1000 - 0.5;
      const byCategory = category === '全部类别';
      const growth = 0.85 + (hash(range + unit + category) % 1000) / 1000 * 0.3;
      const scale = growth * (byCategory ? 1 : CATEGORY_SHARE[CATEGORIES.indexOf(category)]);
      const total = Math.round(cfg.total * scale);
      const done = Math.round(total * (0.81 + rnd('done') * 0.04));
      const labels = Array.from({ length: cfg.n }, (_, i) => cfg.label(i));
      const series = (s, ratio) => labels.map((_, i) => {
        const base = cfg.base * ratio * scale;
        return Math.max(0, Math.round(base + Math.sin((i / Math.max(cfg.n - 1, 1)) * Math.PI * 2) * base * 0.22 + rnd(s + i) * base * 0.36));
      });
      const durations = [0.38, 0.31, 0.19, 0.09].map((share, i) => Math.round(total * share * (1 + rnd('d' + i) * 0.15)));
      durations.push(Math.max(0, total - durations.reduce((a, b) => a + b, 0)));
      const onTime = Math.round(done * (0.909 + rnd('ontime') * 0.03));
      return {
        kpis: {
          total, done, onTime, doneRate: done / total, onTimeRate: onTime / done,
          overdue: Math.round(total * (0.027 + Math.abs(rnd('overdue')) * 0.01)),
          deltas: [12.4, 3.2, -1.1, -6.1].map((v, i) => v * (1 + rnd('g' + i) * 0.4))
        },
        labels,
        trend: [{ label: '受理量', color: PALETTE[0], data: series('a', 1) }, { label: '办结量', color: PALETTE[2], data: series('b', 0.8) }],
        // 选了具体类别时，「类别占比」只剩一项没有意义，换成来源占比
        composition: {
          title: byCategory ? '线索类别占比' : '线索来源占比',
          items: (byCategory ? CATEGORIES : SOURCES).map((label, i) => ({
            label, color: PALETTE[i],
            value: Math.round((byCategory ? CATEGORY_BASE : SOURCE_BASE)[i] * growth * (cfg.total / 1353) * (1 + rnd('c' + i) * 0.1))
          }))
        },
        units: UNITS.map((label, i) => ({
          label, on: unit === '全部单位' || label === unit,
          value: Math.round(REPORT_BASE[i] * scale * (cfg.total / 1353) * (1 + rnd('u' + i) * 0.15))
        })).sort((a, b) => b.value - a.value),
        duration: DURATION_LABELS.map((label, i) => ({ label, value: durations[i] }))
      };
    };
    // 坐标轴取 4 等分的整齐刻度
    const niceTicks = (maxValue) => {
      const step = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 125, 200, 250, 500, 1000, 1250, 2000, 2500, 5000].find((s) => s * 4 >= maxValue) || 10000;
      return [0, 1, 2, 3, 4].map((k) => k * step);
    };
    const axisText = (props, text) => h('text', Object.assign({ className: 'stats-axis' }, props), text);
    const gridLines = (ticks, x1, x2, y) => ticks.map((t) => h('g', { key: 'grid' + t }, [
      h('line', { key: 'l', x1, x2, y1: y(t), y2: y(t), stroke: t === 0 ? '#D9D9D9' : GRID_COLOR }),
      axisText({ key: 't', x: x1 - 8, y: y(t), dy: '0.35em', textAnchor: 'end' }, t)
    ]));
    const drawTrend = (w, height, labels, series) => {
      const pad = { top: 8, right: 12, bottom: 24, left: 44 };
      const iw = w - pad.left - pad.right, ih = height - pad.top - pad.bottom;
      const ticks = niceTicks(Math.max(...series.flatMap((s) => s.data)));
      const x = (i) => pad.left + (i * iw) / Math.max(labels.length - 1, 1);
      const y = (v) => pad.top + ih - (v / ticks[4]) * ih;
      const line = (data) => data.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
      const every = labels.length <= 12 ? 1 : 5;
      // 点多时隔几个标一个；末尾的标签离上一个太近时不标
      const shown = (i) => i % every === 0 && (every === 1 || labels.length - 1 - i >= every);
      return h('svg', { className: 'stats-svg', width: w, height }, [
        gridLines(ticks, pad.left, w - pad.right, y),
        labels.map((l, i) => shown(i) && axisText({ key: 'x' + i, x: x(i), y: height - 6, textAnchor: 'middle' }, l)),
        h('path', { key: 'area', d: line(series[0].data) + ' L ' + x(labels.length - 1).toFixed(1) + ' ' + y(0).toFixed(1) + ' L ' + pad.left + ' ' + y(0).toFixed(1) + ' Z', fill: 'rgba(22, 119, 255, 0.1)' }),
        series.map((s) => h('path', { key: s.label, d: line(s.data), fill: 'none', stroke: s.color, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' }))
      ]);
    };
    const drawDonut = (size, items) => {
      const r = (size - 24) / 2, c = size / 2, circumference = 2 * Math.PI * r;
      const total = items.reduce((s, d) => s + d.value, 0);
      let offset = 0;
      return h('svg', { className: 'stats-svg', width: size, height: size }, [
        h('circle', { key: 'track', cx: c, cy: c, r, fill: 'none', stroke: GRID_COLOR, strokeWidth: 20 }),
        items.map((d) => {
          const dash = Math.max((d.value / total) * circumference - 2, 0);
          const seg = h('circle', { key: d.label, cx: c, cy: c, r, fill: 'none', stroke: d.color, strokeWidth: 20,
            strokeDasharray: dash + ' ' + (circumference - dash), strokeDashoffset: -offset, transform: 'rotate(-90 ' + c + ' ' + c + ')' },
            h('title', null, d.label + '：' + d.value + '（' + pct(d.value, total) + '）'));
          offset += (d.value / total) * circumference;
          return seg;
        })
      ]);
    };
    const drawHBar = (w, height, items) => {
      const labelW = 108, valueW = 56, barH = 14, rowH = height / items.length;
      const max = Math.max(...items.map((d) => d.value));
      return h('svg', { className: 'stats-svg', width: w, height }, items.map((d, i) => {
        const cy = rowH * i + rowH / 2, bw = (d.value / max) * (w - labelW - valueW);
        return h('g', { key: d.label }, [
          axisText({ key: 'label', className: 'stats-label', x: labelW - 12, y: cy, dy: '0.35em', textAnchor: 'end' }, d.label),
          h('rect', { key: 'bar', x: labelW, y: cy - barH / 2, width: bw, height: barH, rx: 2, fill: d.on ? PALETTE[0] : 'rgba(22, 119, 255, 0.25)' },
            h('title', null, d.label + '：' + d.value + ' 件')),
          axisText({ key: 'value', className: 'stats-label', x: labelW + bw + 8, y: cy, dy: '0.35em' }, d.value)
        ]);
      }));
    };
    const drawColumns = (w, height, items) => {
      const pad = { top: 16, right: 8, bottom: 24, left: 44 }, radius = 2;
      const iw = w - pad.left - pad.right, ih = height - pad.top - pad.bottom;
      const ticks = niceTicks(Math.max(...items.map((d) => d.value)));
      const band = iw / items.length, barW = Math.min(40, band * 0.44);
      const y = (v) => pad.top + ih - (v / ticks[4]) * ih;
      return h('svg', { className: 'stats-svg', width: w, height }, [
        gridLines(ticks, pad.left, w - pad.right, y),
        items.map((d, i) => {
          const x = pad.left + band * i + (band - barW) / 2, top = y(d.value), bottom = y(0);
          return h('g', { key: d.label }, [
            // 柱条只圆上沿两个角
            h('path', { key: 'bar', fill: PALETTE[0],
              d: 'M' + x + ' ' + bottom + ' L' + x + ' ' + (top + radius) + ' Q' + x + ' ' + top + ' ' + (x + radius) + ' ' + top +
                ' L' + (x + barW - radius) + ' ' + top + ' Q' + (x + barW) + ' ' + top + ' ' + (x + barW) + ' ' + (top + radius) + ' L' + (x + barW) + ' ' + bottom + ' Z' },
              h('title', null, d.label + '：' + d.value + ' 件')),
            axisText({ key: 'label', x: x + barW / 2, y: height - 6, textAnchor: 'middle' }, d.label)
          ]);
        })
      ]);
    };
    function useWidth() {
      const ref = React.useRef(null);
      const [width, setWidth] = React.useState(0);
      React.useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const update = () => setWidth(Math.floor(el.clientWidth));
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
      }, []);
      return [ref, width];
    }
    const chartHead = (title, legend) => h('div', { className: 'stats-chart-head' }, [
      h('span', { className: 'page-card-title', key: 'title' }, title),
      legend ? h('span', { className: 'stats-legend', key: 'legend' },
        legend.map((l) => h('span', { className: 'stats-legend-item', key: l.label }, [h('i', { key: 'dot', style: { background: l.color } }), l.label]))) : null
    ]);
    function ChartCard({ title, legend, span, draw }) {
      const [ref, width] = useWidth();
      return h('section', { className: 'page-card stats-chart' + (span ? ' span-' + span : '') }, [
        chartHead(title, legend),
        h('div', { className: 'stats-chart-body', ref }, width > 0 ? draw(width) : null)
      ]);
    }
    function StatsPage() {
      const [range, setRange] = React.useState('近30日');
      const [unit, setUnit] = React.useState('全部单位');
      const [category, setCategory] = React.useState('全部类别');
      const d = statsData(range, unit, category);
      const kpis = [
        { key: 'total', title: '线索受理总量', value: d.kpis.total, suffix: '件' },
        { key: 'doneRate', title: '办结率', value: +(d.kpis.doneRate * 100).toFixed(1), precision: 1, suffix: '%' },
        { key: 'onTimeRate', title: '按期办结率', value: +(d.kpis.onTimeRate * 100).toFixed(1), precision: 1, suffix: '%' },
        { key: 'overdue', title: '超期未办', value: d.kpis.overdue, suffix: '件' }
      ];
      const compTotal = d.composition.items.reduce((s, it) => s + it.value, 0);
      return h('div', { className: 'page-cards' }, [
        // 筛选行：时间范围 + 下拉查询项在左，数据更新时间在右
        h('section', { className: 'page-card stats-filter', key: 'filter' }, [
          h('div', { className: 'stats-filter-left' }, [
            h(Segmented, { key: 'range', value: range, options: Object.keys(RANGES), onChange: setRange }),
            h(Select, { key: 'unit', value: unit, options: filterOptions('全部单位', UNITS), onChange: setUnit, 'aria-label': '办理单位', style: { width: 176 } }),
            h(Select, { key: 'category', value: category, options: filterOptions('全部类别', CATEGORIES), onChange: setCategory, 'aria-label': '线索类别', style: { width: 152 } })
          ]),
          h('span', { className: 'stats-updated', key: 'updated' }, '数据更新时间：2026-12-04 18:00')
        ]),
        // 指标卡：涨跌的颜色按好坏判断——只有「超期未办」是下降为好
        h('div', { className: 'stats-kpis', key: 'kpis' }, kpis.map((k, i) => {
          const delta = d.kpis.deltas[i], up = delta >= 0;
          return h('section', { className: 'page-card stats-kpi', key: k.key }, [
            h(Statistic, { key: 'stat', title: k.title, value: k.value, precision: k.precision, suffix: k.suffix }),
            h('div', { className: 'stats-kpi-delta', key: 'delta', style: { color: up === (i !== 3) ? '#52C41A' : '#FF4D4F' } }, [
              h('span', { className: 'stats-kpi-delta-label', key: 'label' }, '较上期'),
              h(up ? AntIcons.RiseOutlined : AntIcons.FallOutlined, { key: 'icon' }),
              Math.abs(delta).toFixed(1) + '%'
            ])
          ]);
        })),
        // 图表区：5 列网格，左宽右窄——趋势图与条形图各占 3 列，环形图与柱状图各占 2 列
        h('div', { className: 'stats-grid', key: 'grid' }, [
          h(ChartCard, { key: 'trend', title: '线索受理与办结趋势', span: 3, legend: d.trend.map((s) => ({ label: s.label, color: s.color })),
            draw: (w) => drawTrend(w, 260, d.labels, d.trend) }),
          h('section', { className: 'page-card stats-chart span-2', key: 'composition' }, [
            chartHead(d.composition.title),
            h('div', { className: 'stats-donut' }, [
              h('div', { className: 'stats-donut-ring', key: 'ring' }, [
                drawDonut(144, d.composition.items),
                h('div', { className: 'stats-donut-center' }, [h('strong', { key: 'value' }, compTotal.toLocaleString('zh-CN')), h('span', { key: 'label' }, '线索总量')])
              ]),
              h('ul', { className: 'stats-donut-legend', key: 'legend' }, d.composition.items.map((it) =>
                h('li', { key: it.label }, [h('i', { key: 'dot', style: { background: it.color } }), it.label,
                  h('span', { className: 'val', key: 'value' }, it.value), h('span', { className: 'pct', key: 'pct' }, pct(it.value, compTotal))])))
            ])
          ]),
          h(ChartCard, { key: 'units', title: '各办理单位受理量', span: 3, draw: (w) => drawHBar(w, 260, d.units) }),
          h(ChartCard, { key: 'duration', title: '办理时长分布', span: 2, draw: (w) => drawColumns(w, 260, d.duration) })
        ])
      ]);
    }
    createRoot(statsMount).render(h(ConfigProvider, { locale: zhCN }, h(StatsPage)));
  }

  // ===== 应用框架：顶栏一级导航 + 侧边菜单（按 Figma「产品」设计还原） =====
  const appNavMount = document.getElementById('app-nav-mount');
  if (appNavMount && !appNavMount.dataset.pkInit) {
    appNavMount.dataset.pkInit = '1';
    const navItems = [
      { label: '首页', on: true },
      { label: '执法线索管理' },
      { label: '执法行为管理' },
      { label: '执法结果管理' },
      { label: '执法协作管理' },
      { label: '执法辅助支撑' },
      { label: '执法行为预警监督' },
      { label: '低代码配置引擎' },
      { label: '执法评价反馈' }
    ];
    createRoot(appNavMount).render(
      h(ConfigProvider, { locale: zhCN },
        h('nav', { style: { display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 } },
          navItems.map((n, idx) => h('span', { className: 'nav-item' + (n.on ? ' on' : ''), key: idx },
            n.label)))));
  }

  const siderMenuMount = document.getElementById('af-sider-menu-mount');
  if (siderMenuMount && !siderMenuMount.dataset.pkInit) {
    siderMenuMount.dataset.pkInit = '1';
    const page = location.pathname.split('/').pop();
    const links = [
      { label: '新建/编辑表单', href: 'scene-entry.html', icon: 'FormOutlined' },
      { label: '复杂数据展示', href: 'scene-display.html', icon: 'TableOutlined' },
      { label: '报表', href: 'scene-report.html', icon: 'ReconciliationOutlined' },
      { label: '统计', href: 'scene-stats.html', icon: 'BarChartOutlined' }
    ];
    const kids = [];
    links.forEach(function (l) {
      kids.push(h('a', { className: 'af-menu-item' + (l.href === page ? ' on' : ''), href: l.href, key: l.href, title: l.label },
        h(AntIcons[l.icon]), h('span', null, l.label)));
    });
    createRoot(siderMenuMount).render(
      h(ConfigProvider, { locale: zhCN }, h('nav', null, kids)));
  }

  mountDemo('tabs-mount', () => h(Tabs, { items: [
    { key: '1', label: '标签一', children: h('p', { style: { margin: 0 } }, '标签一的内容区域') },
    { key: '2', label: '标签二', children: h('p', { style: { margin: 0 } }, '标签二的内容区域') },
    { key: '3', label: '标签三', children: h('p', { style: { margin: 0 } }, '标签三的内容区域') }
  ] }));

  mountDemo('dropdown-mount', () => h(Dropdown, {
    menu: { items: [
      { key: '1', label: '编辑' },
      { key: '2', label: '复制' },
      { type: 'divider' },
      { key: '3', label: '删除', danger: true }
    ] }
  }, h(Button, null, h(AntIcons.DownOutlined), ' 下拉菜单')));

  mountDemo('tag-mount', () => h('div', { className: 'btn-row' },
    h(Tag, null, '默认标签'),
    h(Tag, { color: 'blue' }, '标签 · blue'),
    h(Tag, { color: 'green' }, '标签 · green'),
    h(Tag, { closable: true }, '可关闭标签')));

  // ===== 数据录入组件 =====
  const CASCADER_OPTIONS = [
    { value: 'east', label: '华东区', children: [{ value: 'sh', label: '上海仓' }, { value: 'hz', label: '杭州仓' }] },
    { value: 'north', label: '华北区', children: [{ value: 'bj', label: '北京仓' }, { value: 'tj', label: '天津仓' }] },
    { value: 'south', label: '华南区', children: [{ value: 'gz', label: '广州仓' }, { value: 'sz', label: '深圳仓' }] }
  ];
  mountDemo('cascader-mount', () => h('div', { style: { maxWidth: 480 } },
    h('h4', { style: { margin: '0 0 8px', fontWeight: 600 } }, '单选'),
    h(Cascader, { placeholder: '请选择', options: CASCADER_OPTIONS, style: { width: 240 } }),
    h('h4', { style: { margin: '24px 0 8px', fontWeight: 600 } }, '多选'),
    h(Cascader, { multiple: true, maxTagCount: 'responsive', placeholder: '请选择（可多选）', options: CASCADER_OPTIONS, style: { width: '100%' } })));

  mountDemo('slider-mount', () => h(Slider, { defaultValue: 30, marks: { 0: '0', 30: '30', 60: '60' }, max: 60 }));

  function TransferDemo() {
    const [keys, setKeys] = React.useState(['a']);
    const list = [
      { key: 'a', title: '用户管理' }, { key: 'b', title: '角色权限' },
      { key: 'c', title: '操作日志' }, { key: 'd', title: '系统设置' }
    ];
    return h(Transfer, { dataSource: list, targetKeys: keys, onChange: (k) => setKeys(k),
      render: (item) => item.title, titles: ['待分配', '已分配'] });
  }
  mountDemo('transfer-mount', () => h(TransferDemo));

  mountDemo('treeselect-mount', () => h(TreeSelect, {
    placeholder: '请选择部门', style: { width: 280 }, treeDefaultExpandAll: true,
    treeData: [
      { title: '研发部', value: 'rd', children: [{ title: '前端组', value: 'rd-fe' }, { title: '后端组', value: 'rd-be' }] },
      { title: '产品部', value: 'pd' }
    ]
  }));

  mountDemo('upload-mount', () => h(Upload, {
    beforeUpload: () => false,
    defaultFileList: [
      { uid: '1', name: 'xxx.png', status: 'uploading', percent: 33, url: 'http://www.baidu.com/xxx.png' },
      { uid: '2', name: 'yyy.png', status: 'done', url: 'http://www.baidu.com/yyy.png' },
      { uid: '3', name: 'zzz.png', status: 'error', response: 'Server Error 500', url: 'http://www.baidu.com/zzz.png' }
    ],
    children: h(Button, { icon: h(AntIcons.UploadOutlined) }, '上传')
  }));

  // 拖拽上传（Upload.Dragger）：文案与样式同表单页。上传进度在本机模拟，不发起网络请求；
  // 文件名含 fail 的文件会模拟上传失败，用来演示失败态
  const draggerChildren = [
    h('p', { className: 'ant-upload-drag-icon', key: 'icon' }, h(AntIcons.InboxOutlined)),
    h('p', { className: 'ant-upload-text', key: 'text' }, '单击或拖动文件到此区域进行上传'),
    h('p', { className: 'ant-upload-hint', key: 'hint' }, '支持单次或批量上传')
  ];
  const fakeRequest = ({ file, onSuccess, onProgress, onError }) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 25;
      if (percent < 100) { onProgress({ percent }); return; }
      clearInterval(timer);
      if (/fail/i.test(file.name)) onError(new Error('上传失败：网络异常（示例）'));
      else onSuccess({ ok: true });
    }, 300);
    return { abort: () => clearInterval(timer) };
  };
  function DraggerDemo({ disabled }) {
    const [fileList, setFileList] = React.useState(disabled ? [] : [{ uid: 'demo-done', name: '需求说明书.pdf', status: 'done' }]);
    return h(Upload.Dragger, { className: 'pk-dragger', multiple: true, disabled, fileList,
      customRequest: fakeRequest, onChange: (info) => setFileList(info.fileList) }, draggerChildren);
  }
  mountDemo('upload-dragger-mount', () => h('div', null,
    h(DraggerDemo, { key: 'default' }),
    h('h4', { style: { margin: '24px 0 8px', fontWeight: 600 } }, '禁用'),
    h(DraggerDemo, { key: 'disabled', disabled: true })
  ));
}

// ===== 原型页的运行环境：docs/design-preview/prototypes/ 下的页面加载这份组件包后，从 window.pk 取 React、antd 等写页面 =====
// （规则见 skill 的 references/case/prototype-page.md）。命名空间在这里显式引入一次——上面各处用的是按名解构出来的组件
window.pk = {
  React,
  ReactDOM: require('react-dom'),
  createRoot,
  antd: require('antd'),
  icons: AntIcons,
  dayjs,
  locale: zhCN
};

window.__pkRender = renderAll;
renderAll();
