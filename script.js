const initialCosts = [
  { name: 'System Analysts Salaries', category: 'Personnel', amount: 48000 },
  { name: 'Interviews', category: 'Data Collection', amount: 7000 },
  { name: 'Questionnaires', category: 'Data Collection', amount: 5000 },
  { name: 'Document Study', category: 'Data Collection', amount: 6000 },
  { name: 'Software & Analytical Tools', category: 'Tools', amount: 8000 },
  { name: 'System Analysis Report & Recommendations', category: 'Documentation', amount: 6000 },
  { name: 'Administrative Expenses & Transportation', category: 'Administration', amount: 5000 }
];
const colors = ['#2563EB', '#06B6D4', '#14B8A6', '#84CC16', '#F59E0B', '#8B9CF6', '#94A3B8'];
const methodInfo = [{name:'Interviews',label:'المقابلات',icon:'◌'},{name:'Questionnaires',label:'الاستبيانات',icon:'▤'},{name:'Document Study',label:'دراسة الوثائق',icon:'▧'}];
let costs = initialCosts.map(item => ({ ...item }));
let chart;
const $ = id => document.getElementById(id);
const money = value => Math.round(Number(value) || 0).toLocaleString('en-US');
const formatEGP = value => `${money(value)} EGP`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

function renderRows() {
  $('costRows').innerHTML = costs.map((item, index) => `<tr>
    <td class="row-num">${String(index + 1).padStart(2, '0')}</td><td class="cost-name" dir="ltr">${escapeHtml(item.name)}</td>
    <td><span class="cost-category">${escapeHtml(item.category)}</span></td>
    <td><div class="amount-cell"><input class="cost-input" type="number" min="0" step="any" inputmode="decimal" aria-label="${escapeHtml(item.name)} cost in EGP" value="${item.amount}" data-index="${index}"></div></td>
    <td class="share-cell" id="share-${index}">0%</td></tr>`).join('');
}
function renderMethods(methodCosts) {
  $('methodCards').innerHTML = methodInfo.map(method => {
    const item = costs.find(cost => cost.name === method.name);
    return `<article class="method-card"><div><span class="method-icon">${method.icon}</span><b>${method.label}</b></div><strong>${money(item.amount)} <small>EGP</small></strong></article>`;
  }).join('');
  $('methodTotal').innerHTML = `${money(methodCosts)} <small>EGP</small>`;
}
function getChart() {
  if (chart || !window.Chart) return;
  chart = new Chart($('costChart'), { type:'doughnut', data:{labels:costs.map(item=>item.name),datasets:[{data:costs.map(item=>item.amount),backgroundColor:colors,borderColor:'#fff',borderWidth:3,hoverOffset:5}]}, options:{responsive:true,maintainAspectRatio:false,cutout:'73%',plugins:{legend:{display:false},tooltip:{callbacks:{label(context){const total=context.dataset.data.reduce((a,b)=>a+b,0);const pct=total ? (context.raw/total*100).toFixed(1) : '0.0';return ` ${context.label}: ${money(context.raw)} EGP (${pct}%)`;}}}}} });
}
function renderLegend(total) {
  $('chartLegend').innerHTML = costs.map((item,index)=>`<div class="legend-item"><span class="legend-dot" style="background:${colors[index]}"></span><span>${escapeHtml(item.name)}</span><b>${total ? (item.amount/total*100).toFixed(1) : '0.0'}%</b></div>`).join('');
}
function calculate() {
  costs.forEach((item,index)=>{const input=document.querySelector(`.cost-input[data-index="${index}"]`); if(input){const parsed=parseFloat(input.value);item.amount=Number.isFinite(parsed)?Math.max(0,parsed):0; if(parsed<0){input.value='0';item.amount=0;}}});
  let budget=parseFloat($('budget').value); const budgetValid=Number.isFinite(budget)&&budget>0;
  if(!budgetValid) budget=0;
  let discount=parseFloat($('discount').value);const discountValid=Number.isFinite(discount)&&discount>=0&&discount<=100;
  if(!discountValid) discount=Number.isFinite(discount)?Math.min(100,Math.max(0,discount)):0;
  $('budgetError').textContent=budgetValid?'':'يجب أن تكون الميزانية أكبر من صفر.';
  $('discountError').textContent=discountValid?'':'أدخل نسبة بين 0 و100.';
  if(!discountValid && Number.isFinite(parseFloat($('discount').value))) $('discount').value=discount;
  const total=costs.reduce((sum,item)=>sum+item.amount,0);
  const methodCosts=costs.slice(1,4).reduce((sum,item)=>sum+item.amount,0);
  const savings=total*discount/100, finalCost=total-savings, before=budget-total, after=budget-finalCost;
  $('totalValue').textContent=money(total);$('dataValue').textContent=money(methodCosts);$('savingsValue').textContent=money(savings);$('finalValue').textContent=money(finalCost);$('chartTotal').textContent=money(total);
  $('budgetReadout').textContent=formatEGP(budget);$('budgetTotal').textContent=formatEGP(total);$('remainingBefore').textContent=formatEGP(before);$('discountReadout').textContent=`${discount}%`;$('savingsReadout').textContent=formatEGP(savings);$('finalReadout').textContent=formatEGP(finalCost);$('remainingAfter').textContent=formatEGP(after);
  const consumed=budgetValid?finalCost/budget*100:0;$('progressText').textContent=`${consumed.toFixed(1)}%`;
  $('progressBar').style.width=`${Math.min(100,Math.max(0,consumed))}%`;
  const over=budgetValid && finalCost>budget; $('progressBar').style.background=over?'#DC2626':'#16A34A';
  $('budgetStatus').className=`status-pill ${over?'over':'good'}`;$('budgetStatus').textContent=over?'! تجاوزت التكلفة حدود الميزانية':'✓ ضمن حدود الميزانية';
  costs.forEach((item,index)=>{const share=$( `share-${index}`);if(share)share.textContent=`${total?(item.amount/total*100).toFixed(1):'0.0'}%`;});
  renderMethods(methodCosts);renderLegend(total);getChart();
  if(chart){chart.data.labels=costs.map(item=>item.name);chart.data.datasets[0].data=costs.map(item=>item.amount);chart.update();}
}
function reset() {
  costs=initialCosts.map(item=>({...item}));$('projectName').value='Hospital Management System';$('organizationName').value='';$('budget').value='100000';$('discount').value='8';renderRows();calculate();
}
function exportReport() {
  if(!window.jspdf?.jsPDF){window.print();return;}
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4'});const left=48;let y=52;
  const read=id=>$(id).value;const budget=parseFloat(read('budget'))||0;const discount=parseFloat(read('discount'))||0;
  const total=costs.reduce((sum,item)=>sum+item.amount,0),dataTotal=costs.slice(1,4).reduce((sum,item)=>sum+item.amount,0),savings=total*discount/100,finalCost=total-savings,remaining=budget-finalCost;
  doc.setFillColor(23,37,84);doc.rect(0,0,595,94,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text('System Analysis Cost Calculator',left,42);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text('System Analysis Phase | Financial Report',left,64);
  y=123;doc.setTextColor(23,37,84);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text('PROJECT INFORMATION',left,y);y+=18;
  doc.setTextColor(30,41,59);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(`Project: ${read('projectName')||'—'}`,left,y);y+=16;if(read('organizationName')){doc.text(`Organization: ${read('organizationName')}`,left,y);y+=16;}doc.text(`Project budget: ${formatEGP(budget)}`,left,y);y+=27;
  doc.setFont('helvetica','bold');doc.setTextColor(23,37,84);doc.setFontSize(12);doc.text('SYSTEM ANALYSIS COST ITEMS',left,y);y+=16;
  const col=[left,left+32,left+350,left+475];doc.setFillColor(239,246,255);doc.rect(left,y-11,499,19,'F');doc.setFontSize(9);doc.text('#',col[0],y);doc.text('Cost item',col[1],y);doc.text('Category',col[2],y);doc.text('Amount (EGP)',col[3],y);y+=18;
  doc.setFont('helvetica','normal');doc.setTextColor(51,65,85);doc.setFontSize(9);
  costs.forEach((item,index)=>{doc.text(String(index+1),col[0],y);doc.text(item.name,col[1],y);doc.text(item.category,col[2],y);doc.text(money(item.amount),col[3],y,{align:'right'});y+=20;doc.setDrawColor(226,232,240);doc.line(left,y-12,547,y-12);});
  y+=7;doc.setFont('helvetica','bold');doc.setTextColor(23,37,84);doc.setFontSize(12);doc.text('FINANCIAL SUMMARY',left,y);y+=19;
  doc.setFontSize(10);doc.setTextColor(30,41,59);doc.setFont('helvetica','normal');
  const entries=[['Total analysis cost',formatEGP(total)],['Data collection cost',formatEGP(dataTotal)],['Discount rate',`${discount}%`],['Expected savings',formatEGP(savings)],['Cost after discount',formatEGP(finalCost)],['Remaining budget after discount',formatEGP(remaining)],['Budget status',finalCost>budget?'Over budget':'Within budget']];
  entries.forEach(([label,value])=>{doc.text(label,left,y);doc.setFont('helvetica','bold');doc.text(value,547,y,{align:'right'});doc.setFont('helvetica','normal');y+=19;});
  y+=17;doc.setTextColor(100,116,139);doc.setFontSize(8);doc.text('This report covers the System Analysis phase only.',left,y);doc.save('system-analysis-cost-report.pdf');
}
renderRows();calculate();
document.addEventListener('input',event=>{if(event.target.matches('.cost-input, #budget, #discount'))calculate();});
document.addEventListener('change',event=>{if(event.target.matches('.cost-input')){const n=parseFloat(event.target.value);if(!Number.isFinite(n)||n<0)event.target.value='0';calculate();}});
$('resetBtn').addEventListener('click',reset);$('exportBtn').addEventListener('click',exportReport);
