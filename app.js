// Lógica de la Calculadora de Costos de Impresión 3D

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const form = document.getElementById('calc-form');
    
    // Materiales
    const materialPriceInput = document.getElementById('material-price');
    const materialWeightInput = document.getElementById('material-weight');
    const printWeightInput = document.getElementById('print-weight');
    const materialWasteInput = document.getElementById('material-waste');

    // Impresión y Energía
    const printTimeHoursInput = document.getElementById('print-time-hours');
    const printTimeMinsInput = document.getElementById('print-time-mins');
    const printerPowerInput = document.getElementById('printer-power');
    const energyCostInput = document.getElementById('energy-cost');

    // Depreciación
    const depreciationToggle = document.getElementById('depreciation-toggle');
    const depreciationFields = document.getElementById('depreciation-fields');
    const printerCostInput = document.getElementById('printer-cost');
    const printerLifespanInput = document.getElementById('printer-lifespan');

    // Mano de Obra e Indirectos
    const laborTimeInput = document.getElementById('labor-time');
    const laborCostInput = document.getElementById('labor-cost');
    const extraCostInput = document.getElementById('extra-cost');

    // Margen
    const profitMarginInput = document.getElementById('profit-margin');
    const profitMarginNum = document.getElementById('profit-margin-num');

    // Resultados
    const resProductionCost = document.getElementById('res-production-cost');
    const resSalesPrice = document.getElementById('res-sales-price');
    const resNetProfit = document.getElementById('res-net-profit');
    const resRoi = document.getElementById('res-roi');
    const donutTotalWeight = document.getElementById('donut-total-weight');

    // Elementos de la leyenda
    const legendValMaterial = document.getElementById('legend-val-material');
    const legendValEnergy = document.getElementById('legend-val-energy');
    const legendItemDepreciation = document.getElementById('legend-item-depreciation');
    const legendValDepreciation = document.getElementById('legend-val-depreciation');
    const legendValLabor = document.getElementById('legend-val-labor');
    const legendValExtra = document.getElementById('legend-val-extra');

    // Elementos de los segmentos del gráfico SVG
    const segmentMaterial = document.getElementById('segment-material');
    const segmentEnergy = document.getElementById('segment-energy');
    const segmentDepreciation = document.getElementById('segment-depreciation');
    const segmentLabor = document.getElementById('segment-labor');
    const segmentExtra = document.getElementById('segment-extra');

    const resetBtn = document.getElementById('reset-btn');

    // Valores por defecto iniciales (para restaurar si se desea)
    const defaults = {
        'material-price': '250.00',
        'material-weight': '1000',
        'print-weight': '85',
        'material-waste': '5',
        'print-time-hours': '4',
        'print-time-mins': '30',
        'printer-power': '150',
        'energy-cost': '0.180',
        'depreciation-toggle': true,
        'printer-cost': '5000',
        'printer-lifespan': '4000',
        'labor-time': '15',
        'labor-cost': '55.00',
        'extra-cost': '0.50',
        'profit-margin': '60'
    };

    // Campos que se persistirán en localStorage
    const persistKeys = [
        'material-price',
        'material-weight',
        'material-waste',
        'printer-power',
        'energy-cost',
        'printer-cost',
        'printer-lifespan',
        'labor-cost',
        'extra-cost',
        'profit-margin'
    ];

    // Cargar datos guardados de localStorage
    function loadSavedSettings() {
        persistKeys.forEach(key => {
            const savedValue = localStorage.getItem(key);
            if (savedValue !== null) {
                const element = document.getElementById(key);
                if (element) element.value = savedValue;
            }
        });

        // Caso especial: Toggle de depreciación
        const savedDepreciationToggle = localStorage.getItem('depreciation-toggle');
        if (savedDepreciationToggle !== null) {
            depreciationToggle.checked = savedDepreciationToggle === 'true';
        }
        
        // Ajustar visualización inicial de depreciación
        toggleDepreciationFields(depreciationToggle.checked);
        
        // Sincronizar campo numérico de margen
        if (profitMarginNum && profitMarginInput) {
            profitMarginNum.value = profitMarginInput.value;
        }
    }

    // Guardar configuraciones en localStorage
    function saveSettings() {
        persistKeys.forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                localStorage.setItem(key, element.value);
            }
        });
        localStorage.setItem('depreciation-toggle', depreciationToggle.checked);
    }

    // Alternar visibilidad de los campos de depreciación
    function toggleDepreciationFields(isChecked) {
        if (isChecked) {
            depreciationFields.classList.remove('collapsed');
            legendItemDepreciation.classList.remove('collapsed');
        } else {
            depreciationFields.classList.add('collapsed');
            legendItemDepreciation.classList.add('collapsed');
        }
    }

    // Formatear moneda genérica con el símbolo ($)
    function formatCurrency(amount) {
        return '$' + amount.toFixed(2);
    }

    // Realizar los cálculos
    function calculateCost() {
        // Obtener y parsear valores
        const matPrice = parseFloat(materialPriceInput.value) || 0;
        const matWeight = parseFloat(materialWeightInput.value) || 1; // evitar división por cero
        const printWeight = parseFloat(printWeightInput.value) || 0;
        const matWaste = parseFloat(materialWasteInput.value) || 0;

        const hours = parseFloat(printTimeHoursInput.value) || 0;
        const mins = parseFloat(printTimeMinsInput.value) || 0;
        const printTimeTotalHours = hours + (mins / 60);

        const power = parseFloat(printerPowerInput.value) || 0;
        const energyCost = parseFloat(energyCostInput.value) || 0;

        const useDepreciation = depreciationToggle.checked;
        const printerCost = parseFloat(printerCostInput.value) || 0;
        const printerLifespan = parseFloat(printerLifespanInput.value) || 1;

        const laborTime = parseFloat(laborTimeInput.value) || 0;
        const laborCost = parseFloat(laborCostInput.value) || 0;
        const extraCost = parseFloat(extraCostInput.value) || 0;

        const margin = parseFloat(profitMarginInput.value) || 0;

        // 1. Costo de Material
        const baseMaterialCost = (printWeight / matWeight) * matPrice;
        const materialCost = baseMaterialCost * (1 + (matWaste / 100));

        // 2. Costo de Electricidad
        const energyConsumptionKwh = (power / 1000) * printTimeTotalHours;
        const electricityCost = energyConsumptionKwh * energyCost;

        // 3. Costo de Depreciación
        const machineCost = useDepreciation ? (printerCost / printerLifespan) * printTimeTotalHours : 0;

        // 4. Costo de Mano de Obra
        const laborCostTotal = (laborTime / 60) * laborCost;

        // 5. Costo de Producción Total
        const totalProduction = materialCost + electricityCost + machineCost + laborCostTotal + extraCost;

        // 6. Precio de Venta (Margen de marcado clásico: Producción * (1 + Margen%))
        const salesPrice = totalProduction * (1 + (margin / 100));
        const netProfit = salesPrice - totalProduction;
        const roi = totalProduction > 0 ? (netProfit / totalProduction) * 100 : 0;

        // --- Renderizar resultados en pantalla ---
        resProductionCost.textContent = formatCurrency(totalProduction);
        resSalesPrice.textContent = formatCurrency(salesPrice);
        resNetProfit.textContent = formatCurrency(netProfit);
        resRoi.textContent = `${roi.toFixed(1)}%`;
        donutTotalWeight.textContent = `${printWeight.toFixed(1)}g`;

        // Sincronizar input numérico de margen
        if (document.activeElement !== profitMarginNum) {
            profitMarginNum.value = margin;
        }

        // --- Actualizar Leyenda y Gráfico ---
        const values = {
            material: materialCost,
            energy: electricityCost,
            depreciation: machineCost,
            labor: laborCostTotal,
            extra: extraCost
        };

        const list = [
            { key: 'material', val: values.material, el: legendValMaterial, segment: segmentMaterial },
            { key: 'energy', val: values.energy, el: legendValEnergy, segment: segmentEnergy },
            { key: 'depreciation', val: values.depreciation, el: legendValDepreciation, segment: segmentDepreciation },
            { key: 'labor', val: values.labor, el: legendValLabor, segment: segmentLabor },
            { key: 'extra', val: values.extra, el: legendValExtra, segment: segmentExtra }
        ];

        // Si la depreciación no está activada, su valor para el gráfico es 0
        if (!useDepreciation) {
            values.depreciation = 0;
            list[2].val = 0;
        }

        const sumForChart = values.material + values.energy + values.depreciation + values.labor + values.extra;

        let accumulatedPercentage = 0;

        list.forEach(item => {
            const pct = sumForChart > 0 ? (item.val / sumForChart) * 100 : 0;
            
            // Actualizar el texto en la leyenda
            item.el.textContent = `${formatCurrency(item.val)} (${pct.toFixed(1)}%)`;

            // Actualizar segmentos SVG
            if (pct > 0) {
                // Dasharray: longitud del segmento pintado y el resto vacío (hasta 100)
                item.segment.setAttribute('stroke-dasharray', `${pct} 100`);
                // Dashoffset: Desplazar hacia atrás acumulativamente
                item.segment.setAttribute('stroke-dashoffset', `-${accumulatedPercentage}`);
                item.segment.style.display = 'block';
                accumulatedPercentage += pct;
            } else {
                item.segment.setAttribute('stroke-dasharray', '0 100');
                item.segment.style.display = 'none';
            }
        });
    }

    // Restablecer valores a los por defecto de la fábrica
    function resetForm() {
        if (confirm('¿Estás seguro de que deseas restablecer todos los campos a los valores por defecto? Se perderán las configuraciones guardadas.')) {
            localStorage.clear();
            
            // Aplicar los defaults
            Object.keys(defaults).forEach(key => {
                const element = document.getElementById(key);
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = defaults[key];
                    } else {
                        element.value = defaults[key];
                    }
                }
            });

            toggleDepreciationFields(depreciationToggle.checked);
            calculateCost();
        }
    }

    // Escuchadores de Eventos
    form.addEventListener('input', (e) => {
        // Evitar doble cálculo si el evento viene del slider o del número del margen (se maneja abajo)
        if (e.target.id === 'profit-margin' || e.target.id === 'profit-margin-num') {
            return;
        }
        calculateCost();
        saveSettings();
    });

    // Sincronizar slider y campo numérico de margen
    profitMarginInput.addEventListener('input', (e) => {
        profitMarginNum.value = e.target.value;
        calculateCost();
        saveSettings();
    });

    profitMarginNum.addEventListener('input', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) val = 0;
        if (val < 0) val = 0;
        
        profitMarginInput.value = Math.min(val, 300); // Clampar visualmente el slider a 300
        calculateCost();
        saveSettings();
    });



    depreciationToggle.addEventListener('change', (e) => {
        toggleDepreciationFields(e.target.checked);
        calculateCost();
        saveSettings();
    });

    resetBtn.addEventListener('click', () => {
        resetForm();
        if (profitMarginNum && profitMarginInput) {
            profitMarginNum.value = profitMarginInput.value;
        }
    });

    // Inicialización de la aplicación
    loadSavedSettings();
    calculateCost();
});
