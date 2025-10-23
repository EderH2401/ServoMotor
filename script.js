document.addEventListener('DOMContentLoaded', () => {

    const heroServoHorn = document.getElementById('hero-servo-horn');
    let heroAngle = 0;
    let heroDirection = 1;
    setInterval(() => {
        heroAngle += heroDirection * 2;
        if (heroAngle >= 90 || heroAngle <= -90) {
            heroDirection *= -1;
        }
        heroServoHorn.style.transform = `translate(-50%, 0) rotate(${heroAngle}deg)`;
    }, 20);

    const anatomyParts = document.querySelectorAll('.anatomy-part');
    const anatomyTitle = document.getElementById('anatomy-title');
    const anatomyText = document.getElementById('anatomy-text');

    const anatomyData = {
        motor: {
            title: 'El Músculo (Motor DC)',
            text: 'Es un motor de corriente continua normal que gira muy rápido. Proporciona el movimiento de giro básico.'
        },
        engranajes: {
            title: 'La Fuerza (Engranajes)',
            text: 'Reducen la alta velocidad del motor para aumentar su fuerza (torque). ¡Es como usar los cambios de una bicicleta para subir una cuesta!'
        },
        potenciometro: {
            title: 'El Sentido del Tacto (Potenciómetro)',
            text: 'Es un sensor de posición angular. Está conectado al eje final y le dice al circuito en qué ángulo exacto se encuentra en todo momento.'
        },
        cerebro: {
            title: 'El Cerebro (Circuito de Control)',
            text: 'Recibe tus órdenes (la señal PWM), las compara con la posición actual que le indica el potenciómetro y mueve el motor hasta que coincidan.'
        }
    };

    const updateAnatomyInfo = (part) => {
        anatomyTitle.textContent = anatomyData[part].title;
        anatomyText.textContent = anatomyData[part].text;
        anatomyParts.forEach(p => {
            p.classList.remove('ring-2', 'ring-offset-2', 'ring-amber-500');
            if (p.dataset.part === part) {
                p.classList.add('ring-2', 'ring-offset-2', 'ring-amber-500');
            }
        });
    };

    anatomyParts.forEach(part => {
        part.addEventListener('mouseenter', () => updateAnatomyInfo(part.dataset.part));
        part.addEventListener('click', () => updateAnatomyInfo(part.dataset.part));
    });

    const pwmSlider = document.getElementById('pwm-slider');
    const angleDisplay = document.getElementById('angle-display');
    const pulseDisplay = document.getElementById('pulse-display');
    const ctx = document.getElementById('pwmChart').getContext('2d');
    
    const pwmChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({ length: 201 }, (_, i) => (i / 10).toFixed(1)),
            datasets: [{
                label: 'Señal PWM',
                data: [],
                borderColor: '#fbbf24',
                backgroundColor: '#fde68a',
                borderWidth: 2,
                pointRadius: 0,
                fill: true,
                stepped: true,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1.2,
                    ticks: {
                        callback: function(value) {
                            return value === 1 ? 'ALTO' : (value === 0 ? 'BAJO' : '');
                        }
                    }
                },
                x: {
                   title: {
                       display: true,
                       text: 'Tiempo (ms)'
                   }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false }
            }
        }
    });

    const updatePwmChart = (angle) => {
        const pulseWidth = 1 + (angle / 180);
        angleDisplay.textContent = `${angle}°`;
        pulseDisplay.textContent = `${pulseWidth.toFixed(2)} ms`;
        
        const newData = Array(201).fill(0);
        const pulseEndIndex = Math.round(pulseWidth * 10);
        for (let i = 1; i <= pulseEndIndex; i++) {
            newData[i] = 1;
        }
        
        pwmChart.data.datasets[0].data = newData;
        pwmChart.update('none');
    };

    pwmSlider.addEventListener('input', (e) => {
        updatePwmChart(parseInt(e.target.value));
    });
    updatePwmChart(90);

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;

            tabBtns.forEach(b => {
                b.classList.remove('text-slate-900', 'border-amber-500');
                b.classList.add('text-slate-500', 'border-transparent');
            });
            btn.classList.add('text-slate-900', 'border-amber-500');
            btn.classList.remove('text-slate-500', 'border-transparent');

            tabContents.forEach(content => {
                if (content.id === tabId) {
                    content.classList.remove('hidden');

                } else {
                    content.classList.add('hidden');
                }
            });
        });
    });
    document.querySelector('.tab-btn[data-tab="conexion"]').click();

    const simBtn1 = document.getElementById('simulate-btn-1');
    const simServo1 = document.getElementById('sim-servo-1');
    let isSimulating1 = false;
    simBtn1.addEventListener('click', () => {
        if(isSimulating1) return;
        isSimulating1 = true;
        simBtn1.textContent = 'Simulando...';
        simBtn1.disabled = true;

        let angle = 0;
        const to180 = setInterval(() => {
            angle++;
            simServo1.style.transform = `translate(-50%, 0) rotate(${angle}deg)`;
            if(angle >= 180) {
                clearInterval(to180);
                const to0 = setInterval(() => {
                    angle--;
                     simServo1.style.transform = `translate(-50%, 0) rotate(${angle}deg)`;
                    if(angle <= 0) {
                        clearInterval(to0);
                        isSimulating1 = false;
                        simBtn1.textContent = 'Simular de Nuevo';
                        simBtn1.disabled = false;
                    }
                }, 15);
            }
        }, 15);
    });

    const potSlider = document.getElementById('pot-slider');
    const simServo2 = document.getElementById('sim-servo-2');
    const potAngle = document.getElementById('pot-angle');

    potSlider.addEventListener('input', (e) => {
        const angle = e.target.value;
        simServo2.style.transform = `translate(-50%, 0) rotate(${angle}deg)`;
        potAngle.textContent = `${angle}°`;
    });
});