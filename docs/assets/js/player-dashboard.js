(function() {
    var data = window.PLAYER_DATA || { sweepstakesBalance: 0, games: [] };
    var gamesById = {};
    data.games.forEach(function(g) { gamesById[g.id] = g; });

    function openModal(id) {
        var m = document.getElementById(id);
        if (m) m.setAttribute('aria-hidden', 'false');
    }
    function closeModal(id) {
        var m = document.getElementById(id);
        if (m) m.setAttribute('aria-hidden', 'true');
    }
    window.openModal = openModal;
    window.closeModal = closeModal;

    document.querySelectorAll('[data-close]').forEach(function(btn) {
        btn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); closeModal(btn.getAttribute('data-close')); };
    });
    document.querySelectorAll('.modal-backdrop').forEach(function(b) {
        var id = b.getAttribute('data-close');
        if (id) b.onclick = function(e) { e.preventDefault(); e.stopPropagation(); closeModal(id); };
    });

    function bindGameCardActions(card) {
        var gid = parseInt(card.getAttribute('data-game-id'), 10);
        var g = gamesById[gid];
        var addBtn = card.querySelector('.btn-add-credits');
        var withdrawBtn = card.querySelector('.btn-withdraw-credits');
        if (addBtn) addBtn.onclick = function() {
            if (data.sweepstakesBalance < 0.01) openModal('lowBalanceModal');
            else {
                document.getElementById('addCreditsGameName').textContent = g ? g.name : 'Game';
                document.getElementById('addCreditsAvailable').textContent = '$' + data.sweepstakesBalance.toFixed(2);
                document.getElementById('addCreditsAmount').value = '';
                document.getElementById('addCreditsAmount').dataset.gameId = gid;
                openModal('addCreditsModal');
            }
        };
        if (withdrawBtn) withdrawBtn.onclick = function() {
            document.getElementById('withdrawCreditsGameName').textContent = g ? g.name : 'Game';
            document.getElementById('withdrawCreditsAvailable').textContent = '$' + (g ? g.balance.toFixed(2) : '0.00');
            document.getElementById('withdrawCreditsAmount').value = '';
            document.getElementById('withdrawCreditsAmount').dataset.gameId = gid;
            openModal('withdrawCreditsModal');
        };
        card.querySelectorAll('.copy-btn[data-copy]').forEach(function(btn) {
            btn.onclick = function() {
                var val = btn.getAttribute('data-copy');
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(val).then(function() {
                        var i = btn.querySelector('i');
                        if (i) { i.className = 'fa-solid fa-check'; setTimeout(function() { i.className = 'fa-solid fa-copy'; }, 1500); }
                    });
                }
            };
        });
    }

    document.querySelectorAll('#gameCardsGrid .game-account-card').forEach(function(card) { bindGameCardActions(card); });

    var gameUrls = data.gameUrls || {};
    function setPlayNowLinks(card) {
        var gid = parseInt(card.getAttribute('data-game-id'), 10);
        var url = gameUrls[gid];
        var btn = card.querySelector('.btn-play-now');
        if (btn && url) {
            btn.href = url;
            btn.target = '_blank';
            btn.rel = 'noopener';
            btn.removeAttribute('onclick');
        }
    }
    document.querySelectorAll('.game-account-card').forEach(setPlayNowLinks);

    var addGameCard = document.getElementById('addGameCard');
    var addGameBtn = document.getElementById('addGameBtn');
    var hiddenGameCards = document.getElementById('hiddenGameCards');
    var addGameModalGrid = document.getElementById('addGameModalGrid');

    function openAddGameModal() {
        if (addGameModalGrid && addGameModalGrid.children.length > 0) {
            openModal('addGameModal');
        }
    }

    if (addGameCard) addGameCard.onclick = openAddGameModal;
    if (addGameBtn) addGameBtn.onclick = function(e) { e.stopPropagation(); openAddGameModal(); };
    var findSectionAddBtn = document.getElementById('findSectionAddGameBtn');
    if (findSectionAddBtn) findSectionAddBtn.onclick = openAddGameModal;

    document.querySelectorAll('.add-game-tile').forEach(function(tile) {
        tile.onclick = function() {
            var gid = parseInt(tile.getAttribute('data-game-id'), 10);
            var hiddenCard = hiddenGameCards ? hiddenGameCards.querySelector('.game-account-card[data-game-id="' + gid + '"]') : null;
            if (hiddenCard) {
                var clone = hiddenCard.cloneNode(true);
                var addCard = document.getElementById('addGameCard');
                document.getElementById('gameCardsGrid').insertBefore(clone, addCard);
                bindGameCardActions(clone);
                setPlayNowLinks(clone);
                tile.remove();
                closeModal('addGameModal');
                if (addGameModalGrid && addGameModalGrid.children.length === 0 && addCard) addCard.classList.add('hidden');
            }
        };
    });

    document.getElementById('addCreditsConfirm').onclick = function() {
        var inp = document.getElementById('addCreditsAmount');
        var amt = parseFloat(inp.value) || 0;
        if (amt <= 0) { alert('Enter a valid amount'); return; }
        if (amt > data.sweepstakesBalance) { alert('Insufficient balance'); return; }
        alert('Add credits demo — would process in live app');
        closeModal('addCreditsModal');
    };

    document.getElementById('withdrawCreditsConfirm').onclick = function() {
        var inp = document.getElementById('withdrawCreditsAmount');
        var amt = parseFloat(inp.value) || 0;
        var gid = parseInt(inp.dataset.gameId, 10);
        var g = gamesById[gid];
        if (amt <= 0) { alert('Enter a valid amount'); return; }
        if (g && amt > g.balance) { alert('Insufficient game balance'); return; }
        alert('Withdraw credits demo — would process in live app');
        closeModal('withdrawCreditsModal');
    };

    var findGameInput = document.getElementById('findGameInput');
    var findGameDropdown = document.getElementById('findGameDropdown');
    var findGameDropdownList = document.getElementById('findGameDropdownList');
    var findDropdownHideTimer = null;

    function filterGameCards(q) {
        q = (q || '').toLowerCase().trim();
        document.querySelectorAll('.game-account-card').forEach(function(card) {
            var name = (card.querySelector('.game-account-name') || {}).textContent || '';
            card.style.display = q === '' || name.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
        });
    }

    function renderFindDropdown(q) {
        if (!findGameDropdownList || !data.games) return;
        q = (q || '').toLowerCase().trim();
        var filtered = data.games.filter(function(g) { return g.name.toLowerCase().indexOf(q) !== -1; });
        if (filtered.length === 0) {
            findGameDropdownList.innerHTML = '<div class="my-games-search-dropdown-empty">No games found</div>';
            return;
        }
        findGameDropdownList.innerHTML = filtered.map(function(g) {
            return '<button type="button" class="my-games-search-dropdown-item" data-game-id="' + g.id + '" data-game-name="' + g.name + '">' +
                '<img src="' + (g.thumb || '') + '" alt="" class="my-games-search-dropdown-thumb">' +
                '<span>' + (g.name || '') + '</span></button>';
        }).join('');
        findGameDropdownList.querySelectorAll('.my-games-search-dropdown-item').forEach(function(btn) {
            btn.onclick = function() {
                var name = btn.getAttribute('data-game-name') || '';
                findGameInput.value = name;
                filterGameCards(name);
                findGameDropdown.setAttribute('aria-hidden', 'true');
            };
        });
    }

    function showFindDropdown() {
        if (findGameDropdown) {
            findGameDropdown.setAttribute('aria-hidden', 'false');
            renderFindDropdown(findGameInput ? findGameInput.value : '');
        }
    }

    function hideFindDropdown() {
        findDropdownHideTimer = setTimeout(function() {
            if (findGameDropdown) findGameDropdown.setAttribute('aria-hidden', 'true');
        }, 150);
    }

    if (findGameInput && findGameDropdown) {
        findGameInput.addEventListener('focus', function() { clearTimeout(findDropdownHideTimer); showFindDropdown(); });
        findGameInput.addEventListener('input', function() {
            var q = this.value;
            filterGameCards(q);
            renderFindDropdown(q);
            showFindDropdown();
        });
        findGameInput.addEventListener('blur', hideFindDropdown);
        findGameDropdown.addEventListener('mousedown', function(e) { e.preventDefault(); });
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.my-games-search-wrap')) hideFindDropdown();
        });
    }

    var purchaseMethod = '';
    var purchaseMethodLabel = '';
    var updatePurchaseStepIndicator = function(step) {
        var s1 = document.getElementById('purchaseStepIndicator1');
        var s2 = document.getElementById('purchaseStepIndicator2');
        var c1 = s1 ? s1.querySelector('.purchase-progress-circle') : null;
        var c2 = s2 ? s2.querySelector('.purchase-progress-circle') : null;
        if (!s1 || !s2) return;
        s1.classList.remove('purchase-progress-done', 'purchase-progress-current');
        s2.classList.remove('purchase-progress-done', 'purchase-progress-current');
        if (step === 1) {
            s1.classList.add('purchase-progress-current');
            if (c1) { c1.innerHTML = '<span class="step-num">1</span>'; }
            if (c2) { c2.innerHTML = '<span class="step-num">2</span>'; }
        } else {
            s1.classList.add('purchase-progress-done');
            s2.classList.add('purchase-progress-current');
            if (c1) { c1.innerHTML = '<i class="fa-solid fa-check"></i>'; }
            if (c2) { c2.innerHTML = '<span class="step-num">2</span>'; }
        }
    };
    var openPurchaseModal = function() {
        var bal = '$' + data.sweepstakesBalance.toFixed(2);
        document.getElementById('purchaseCurrentBalance').textContent = bal;
        var bal2 = document.getElementById('purchaseCurrentBalance2');
        if (bal2) bal2.textContent = bal;
        document.getElementById('purchaseStep1').style.display = 'block';
        document.getElementById('purchaseStep2').style.display = 'none';
        updatePurchaseStepIndicator(1);
        document.querySelectorAll('.purchase-method-card, .purchase-method').forEach(function(m) { m.classList.remove('selected'); });
        purchaseMethod = '';
        purchaseMethodLabel = '';
        openModal('purchaseModal');
    };
    window.openPurchaseModal = openPurchaseModal;

    document.getElementById('lowBalancePurchaseBtn').onclick = function() {
        closeModal('lowBalanceModal');
        openPurchaseModal();
    };

    var sidebarPurchase = document.getElementById('sidebarPurchase');
    if (sidebarPurchase && sidebarPurchase.getAttribute('data-open-purchase-modal')) {
        sidebarPurchase.onclick = function(e) {
            e.preventDefault();
            openPurchaseModal();
        };
    }

    var walletBtn = document.getElementById('walletBtn');
    if (walletBtn) {
        walletBtn.onclick = function() {
            var sweepstakes = walletBtn.getAttribute('data-sweepstakes') || '0';
            var inGames = walletBtn.getAttribute('data-amount-in-games') || '0';
            var el1 = document.getElementById('walletsSweepstakesBalance');
            var el2 = document.getElementById('walletsAmountInGames');
            if (el1) el1.textContent = '$' + parseFloat(sweepstakes).toFixed(2);
            if (el2) el2.textContent = '$' + parseFloat(inGames).toFixed(2);
            openModal('walletsModal');
        };
    }

    var walletsPurchaseBtn = document.getElementById('walletsPurchaseBtn');
    if (walletsPurchaseBtn) {
        walletsPurchaseBtn.onclick = function(e) {
            e.preventDefault();
            closeModal('walletsModal');
            openPurchaseModal();
        };
    }

    var openCashoutModal = function() {
        var bal = '$' + data.sweepstakesBalance.toFixed(2);
        var bal2 = document.getElementById('cashoutCurrentBalance2');
        if (bal2) bal2.textContent = bal;
        document.getElementById('cashoutStep1').style.display = 'block';
        document.getElementById('cashoutStep2').style.display = 'none';
        document.getElementById('cashoutStep3').style.display = 'none';
        for (var i = 1; i <= 3; i++) {
            var s = document.getElementById('cashoutStepIndicator' + i);
            var c = s ? s.querySelector('.cashout-progress-circle') : null;
            if (!s) continue;
            s.classList.remove('cashout-progress-current', 'cashout-progress-done');
            if (i === 1) s.classList.add('cashout-progress-current');
            if (c) c.innerHTML = '<span class="step-num">' + i + '</span>';
        }
        document.querySelectorAll('.cashout-method-card').forEach(function(m) { m.classList.remove('selected'); });
        openModal('cashoutModal');
    };
    window.openCashoutModal = openCashoutModal;

    var walletsCashoutBtn = document.getElementById('walletsCashoutBtn');
    if (walletsCashoutBtn) {
        walletsCashoutBtn.onclick = function(e) {
            e.preventDefault();
            closeModal('walletsModal');
            openCashoutModal();
        };
    }

    var sidebarCashout = document.getElementById('sidebarCashout');
    if (sidebarCashout && sidebarCashout.getAttribute('data-open-cashout-modal')) {
        sidebarCashout.onclick = function(e) {
            e.preventDefault();
            openCashoutModal();
        };
    }

    if (window.location.search.indexOf('open=purchase') !== -1) {
        openPurchaseModal();
        if (history.replaceState) history.replaceState(null, '', window.location.pathname);
    }
    if (window.location.search.indexOf('open=cashout') !== -1) {
        openCashoutModal();
        if (history.replaceState) history.replaceState(null, '', window.location.pathname);
    }

    document.querySelectorAll('.purchase-method-card, .purchase-method').forEach(function(btn) {
        btn.onclick = function() {
            document.querySelectorAll('.purchase-method-card, .purchase-method').forEach(function(m) { m.classList.remove('selected'); });
            btn.classList.add('selected');
            purchaseMethod = btn.getAttribute('data-method') || '';
            purchaseMethodLabel = btn.getAttribute('data-label') || btn.innerText.replace(/\s+/g, ' ').trim();
        };
    });

    document.getElementById('purchaseNext').onclick = function() {
        if (!purchaseMethod) { alert('Select a payment method'); return; }
        document.getElementById('purchaseMethodLabel').textContent = purchaseMethodLabel || purchaseMethod.toUpperCase();
        var bal = document.getElementById('purchaseCurrentBalance').textContent;
        var bal2 = document.getElementById('purchaseCurrentBalance2');
        if (bal2) bal2.textContent = bal;
        document.getElementById('purchaseStep1').style.display = 'none';
        document.getElementById('purchaseStep2').style.display = 'block';
        updatePurchaseStepIndicator(2);
        var amtInp = document.getElementById('purchaseAmountInput');
        if (amtInp) { amtInp.value = ''; amtInp.classList.remove('input-error'); }
        document.querySelectorAll('.purchase-amount-btn').forEach(function(b) { b.classList.remove('selected'); });
        var bonusTag = document.getElementById('purchaseBonusTag');
        var selectedCard = document.querySelector('.purchase-method-card.selected');
        var bonus = selectedCard ? parseInt(selectedCard.getAttribute('data-bonus') || '0', 10) : 0;
        if (bonusTag) {
            if (bonus > 0) {
                bonusTag.textContent = bonus + '% BONUS';
                bonusTag.style.display = '';
                bonusTag.classList.toggle('purchase-bonus-50', bonus >= 50);
            } else {
                bonusTag.style.display = 'none';
            }
        }
    };

    document.getElementById('purchaseBack').onclick = function() {
        document.getElementById('purchaseStep1').style.display = 'block';
        document.getElementById('purchaseStep2').style.display = 'none';
        updatePurchaseStepIndicator(1);
    };

    document.querySelectorAll('.purchase-amount-btn').forEach(function(btn) {
        btn.onclick = function() {
            document.querySelectorAll('.purchase-amount-btn').forEach(function(b) { b.classList.remove('selected'); });
            btn.classList.add('selected');
            var amt = btn.getAttribute('data-amount');
            document.getElementById('purchaseAmountInput').value = '$ ' + amt;
            document.getElementById('purchaseAmountInput').classList.remove('input-error');
        };
    });

    document.getElementById('purchasePay').onclick = function() {
        var amtRaw = (document.getElementById('purchaseAmountInput').value || '').replace(/[^0-9.]/g, '');
        var amt = parseFloat(amtRaw) || 0;
        if (amt < 10 || amt > 200) { alert('Amount must be between $10 and $200'); return; }
        var phone = (document.getElementById('purchasePhoneInput').value || '').replace(/\D/g, '');
        if (phone.length < 10) { alert('Please enter a valid phone number'); return; }
        if (!document.getElementById('purchaseTermsCheck').checked) { alert('Please agree to the terms and conditions'); return; }
        alert('Purchase demo — would connect to payment provider in live app');
        closeModal('purchaseModal');
    };

    var cashoutMethod = '';
    var cashoutMethodLabel = '';
    document.querySelectorAll('.cashout-method-card').forEach(function(btn) {
        btn.onclick = function() {
            document.querySelectorAll('.cashout-method-card').forEach(function(m) { m.classList.remove('selected'); });
            btn.classList.add('selected');
            cashoutMethod = btn.getAttribute('data-method') || '';
            cashoutMethodLabel = btn.getAttribute('data-label') || '';
        };
    });

    document.getElementById('cashoutNext').onclick = function() {
        if (!cashoutMethod) { alert('Select a cashout method'); return; }
        document.getElementById('cashoutStep1').style.display = 'none';
        document.getElementById('cashoutStep2').style.display = 'block';
        document.getElementById('cashoutCurrentBalance2').textContent = '$' + data.sweepstakesBalance.toFixed(2);
        var methodDisplay = document.getElementById('cashoutMethodDisplay');
        if (methodDisplay) {
            var icon = cashoutMethod === 'paypal' ? '<i class="fa-brands fa-paypal"></i> ' : cashoutMethod === 'cashapp' ? '<i class="fa-solid fa-dollar-sign"></i> ' : '<i class="fa-solid fa-university"></i> ';
            methodDisplay.innerHTML = icon + '<strong id="cashoutMethodLabel">' + cashoutMethodLabel + '</strong>';
        }
        for (var i = 1; i <= 3; i++) {
            var s = document.getElementById('cashoutStepIndicator' + i);
            var c = s ? s.querySelector('.cashout-progress-circle') : null;
            if (!s) continue;
            s.classList.remove('cashout-progress-current', 'cashout-progress-done');
            if (i < 2) s.classList.add('cashout-progress-done');
            else if (i === 2) s.classList.add('cashout-progress-current');
            if (c) c.innerHTML = i < 2 ? '<i class="fa-solid fa-check"></i>' : '<span class="step-num">' + i + '</span>';
        }
        document.getElementById('cashoutAmountInput').value = '';
        document.getElementById('cashoutCashtagInput').value = '';
        document.getElementById('cashoutPaypalInput').value = '';
        var cashtagWrap = document.getElementById('cashoutCashtagWrap');
        var paypalWrap = document.getElementById('cashoutPaypalWrap');
        if (cashtagWrap) cashtagWrap.style.display = cashoutMethod === 'cashapp' ? '' : 'none';
        if (paypalWrap) paypalWrap.style.display = (cashoutMethod === 'paypal' || cashoutMethod === 'ach') ? '' : 'none';
    };

    document.getElementById('cashoutBack').onclick = function() {
        document.getElementById('cashoutStep1').style.display = 'block';
        document.getElementById('cashoutStep2').style.display = 'none';
        for (var i = 1; i <= 3; i++) {
            var s = document.getElementById('cashoutStepIndicator' + i);
            var c = s ? s.querySelector('.cashout-progress-circle') : null;
            if (!s) continue;
            s.classList.remove('cashout-progress-current', 'cashout-progress-done');
            if (i === 1) s.classList.add('cashout-progress-current');
            if (c) c.innerHTML = '<span class="step-num">' + i + '</span>';
        }
    };

    document.getElementById('cashoutNext2').onclick = function() {
        var raw = (document.getElementById('cashoutAmountInput').value || '').replace(/[^0-9.]/g, '');
        var amt = parseFloat(raw) || 0;
        if (amt <= 0) { alert('Enter an amount'); return; }
        if (amt < 100) { alert('Minimum amount is $100'); return; }
        if (amt > 1500) { alert('Maximum amount is $1500'); return; }
        if (cashoutMethod === 'cashapp') {
            var cashtag = (document.getElementById('cashoutCashtagInput').value || '').trim();
            if (!cashtag || cashtag.indexOf('$') === -1) { alert('Please enter your Cashtag (e.g. $YourName)'); return; }
        }
        if (cashoutMethod === 'paypal' || cashoutMethod === 'ach') {
            var paypalEmail = (document.getElementById('cashoutPaypalInput').value || '').trim();
            if (!paypalEmail || paypalEmail.indexOf('@') === -1) { alert('Please enter your email'); return; }
        }
        if (data.sweepstakesBalance < amt) {
            alert('Not enough balance');
            return;
        }
        document.getElementById('cashoutConfirmMethod').textContent = cashoutMethodLabel;
        document.getElementById('cashoutConfirmAmount').textContent = '$' + amt.toFixed(2);
        var recipient = cashoutMethod === 'cashapp' ? (document.getElementById('cashoutCashtagInput').value || '').trim() : (document.getElementById('cashoutPaypalInput').value || '').trim();
        document.getElementById('cashoutConfirmRecipient').textContent = recipient;
        document.getElementById('cashoutStep2').style.display = 'none';
        document.getElementById('cashoutStep3').style.display = 'block';
        for (var i = 1; i <= 3; i++) {
            var s = document.getElementById('cashoutStepIndicator' + i);
            var c = s ? s.querySelector('.cashout-progress-circle') : null;
            if (!s) continue;
            s.classList.remove('cashout-progress-current', 'cashout-progress-done');
            if (i < 3) s.classList.add('cashout-progress-done');
            else s.classList.add('cashout-progress-current');
            if (c) c.innerHTML = i < 3 ? '<i class="fa-solid fa-check"></i>' : '<span class="step-num">3</span>';
        }
    };

    document.getElementById('cashoutBack2').onclick = function() {
        document.getElementById('cashoutStep2').style.display = 'block';
        document.getElementById('cashoutStep3').style.display = 'none';
        for (var i = 1; i <= 3; i++) {
            var s = document.getElementById('cashoutStepIndicator' + i);
            var c = s ? s.querySelector('.cashout-progress-circle') : null;
            if (!s) continue;
            s.classList.remove('cashout-progress-current', 'cashout-progress-done');
            if (i === 2) s.classList.add('cashout-progress-current');
            if (c) c.innerHTML = i <= 2 ? '<span class="step-num">' + i + '</span>' : '<span class="step-num">3</span>';
        }
    };

    document.getElementById('cashoutConfirm').onclick = function() {
        alert('Cashout demo — would connect to payment provider in live app');
        closeModal('cashoutModal');
    };

    var userBtn = document.getElementById('userBtn');
    var userDropdown = document.getElementById('userDropdown');
    if (userBtn && userDropdown) {
        userBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            var isOpen = userDropdown.getAttribute('aria-hidden') === 'false';
            userDropdown.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
            userBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        });
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.player-user-wrap')) {
                userDropdown.setAttribute('aria-hidden', 'true');
                userBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    var chatSupportBtn = document.getElementById('chatSupportBtn');
    var chatSupportDropdown = document.getElementById('chatSupportDropdown');
    if (chatSupportBtn && chatSupportDropdown) {
        chatSupportBtn.onclick = function(e) {
            e.stopPropagation();
            var open = chatSupportDropdown.getAttribute('aria-hidden') === 'false';
            chatSupportDropdown.setAttribute('aria-hidden', open ? 'true' : 'false');
            chatSupportBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
        };
        document.addEventListener('click', function() {
            chatSupportDropdown.setAttribute('aria-hidden', 'true');
            chatSupportBtn.setAttribute('aria-expanded', 'false');
        });
    }
})();
