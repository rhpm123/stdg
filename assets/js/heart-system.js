// Heart System for Game
// 하트 시스템 관리

class HeartSystem {
  constructor() {
    this.maxHearts = 5;
    this.currentHearts = this.maxHearts;
    this.initialized = false;
  }

  // 하트 시스템 초기화
  init() {
    console.log('❤️ 하트 시스템 초기화 중...');
    this.initialized = true;
    this.updateUI();
    return this;
  }

  // 하트 사용
  useHeart() {
    if (this.currentHearts > 0) {
      this.currentHearts--;
      this.updateUI();
      console.log(`💔 하트 사용됨. 남은 하트: ${this.currentHearts}`);
      return true;
    }
    console.log('💔 하트가 부족합니다!');
    return false;
  }

  // 하트 회복
  restoreHeart() {
    if (this.currentHearts < this.maxHearts) {
      this.currentHearts++;
      this.updateUI();
      console.log(`💚 하트 회복됨. 현재 하트: ${this.currentHearts}`);
      return true;
    }
    return false;
  }

  // UI 업데이트
  updateUI() {
    const heartDisplay = document.getElementById('heartDisplay') || document.getElementById('lives');
    
    // 하트를 세로로 배치하기 위해 div 구조로 변경
    if (heartDisplay) {
      heartDisplay.innerHTML = '';
      heartDisplay.className = 'heart-vertical-container';
      
      // 각 하트를 개별 div로 생성
      for (let i = 0; i < this.maxHearts; i++) {
        const heartDiv = document.createElement('div');
        heartDiv.className = 'heart-item';
        heartDiv.textContent = i < this.currentHearts ? '❤️' : '🤍';
        heartDisplay.appendChild(heartDiv);
      }
    }
    
    // 사이드바 동기화용 텍스트 (기존 형태 유지)
    const heartText = '❤️'.repeat(this.currentHearts) + '🤍'.repeat(this.maxHearts - this.currentHearts);
    
    // ✅ Figma 헤더 하트 업데이트
    this.updateFigmaHeaderHearts();
    
    // ✅ Figma 사이드바 하트 업데이트  
    this.updateFigmaSidebarHearts();
    
    // ✅ Figma 체력바 업데이트
    this.updateFigmaHealthBar();
    
    // ✅ 사이드바 생명 동기화 (새로 추가된 로직)
    if (window.layoutManager && typeof window.layoutManager.syncToSidebar === 'function') {
      // 사이드바도 세로 배치로 동기화
      const sidebarLives = document.getElementById('sidebarLives');
      if (sidebarLives) {
        sidebarLives.innerHTML = '';
        sidebarLives.className = 'heart-vertical-container';
        
        for (let i = 0; i < this.maxHearts; i++) {
          const heartDiv = document.createElement('div');
          heartDiv.className = 'heart-item';
          heartDiv.textContent = i < this.currentHearts ? '❤️' : '🤍';
          sidebarLives.appendChild(heartDiv);
        }
      }
      
      console.log('💖 사이드바 하트 동기화 완료 (세로 배치)');
    }
  }

  /**
   * Figma 헤더 하트 업데이트
   */
  updateFigmaHeaderHearts() {
    const figmaHeaderHearts = document.getElementById('figmaHeaderHearts');
    if (figmaHeaderHearts) {
      const heartText = `❤️ X${this.currentHearts}`;
      figmaHeaderHearts.textContent = heartText;
      
      // 하트 감소 애니메이션
      if (this.currentHearts < this.maxHearts) {
        figmaHeaderHearts.classList.add('heart-decreased');
        setTimeout(() => {
          figmaHeaderHearts.classList.remove('heart-decreased');
        }, 500);
      }
      
      // 하트 소진 시 경고 스타일
      if (this.currentHearts === 0) {
        figmaHeaderHearts.classList.add('hearts-empty');
      } else {
        figmaHeaderHearts.classList.remove('hearts-empty');
      }
      
      console.log(`💖 Figma 헤더 하트 업데이트: ${heartText}`);
    }
  }
  
  /**
   * Figma 사이드바 하트 업데이트
   */
  updateFigmaSidebarHearts() {
    const figmaHeartsText = document.getElementById('figmaHeartsText');
    if (figmaHeartsText) {
      // 기존 하트 아이콘과 카운트 span들 찾기
      const heartIcon = figmaHeartsText.querySelector('.heart-icon');
      const heartCount = figmaHeartsText.querySelector('.heart-count');
      
      if (heartIcon && heartCount) {
        heartIcon.textContent = '❤️ ';
        heartCount.textContent = `X${this.currentHearts}`;
        
        // 하트 감소 애니메이션
        if (this.currentHearts < this.maxHearts) {
          figmaHeartsText.classList.add('heart-decreased');
          setTimeout(() => {
            figmaHeartsText.classList.remove('heart-decreased');
          }, 500);
        }
        
        // 하트 소진 시 경고 스타일
        if (this.currentHearts === 0) {
          figmaHeartsText.classList.add('hearts-empty');
        } else {
          figmaHeartsText.classList.remove('hearts-empty');
        }
        
        console.log(`💖 Figma 사이드바 하트 업데이트: ❤️ X${this.currentHearts}`);
      } else {
        // span 구조가 없으면 기본 텍스트로 설정
        figmaHeartsText.textContent = `❤️ X${this.currentHearts}`;
      }
    }
  }
  
  /**
   * Figma 체력바 업데이트
   */
  updateFigmaHealthBar() {
    const figmaHealthBar = document.querySelector('.figma-health-bar');
    if (figmaHealthBar) {
      // 하트 비율 계산 (0~100%)
      const healthPercentage = (this.currentHearts / this.maxHearts) * 100;
      
      // 체력바 높이 조정
      figmaHealthBar.style.height = `${healthPercentage}%`;
      
      // 체력 상태에 따른 색상 변경
      if (healthPercentage <= 20) {
        figmaHealthBar.style.backgroundColor = '#e74c3c'; // 빨간색 (위험)
        figmaHealthBar.classList.add('health-critical');
      } else if (healthPercentage <= 50) {
        figmaHealthBar.style.backgroundColor = '#f39c12'; // 주황색 (경고)
        figmaHealthBar.classList.remove('health-critical');
        figmaHealthBar.classList.add('health-warning');
      } else {
        figmaHealthBar.style.backgroundColor = ''; // 기본 색상 (안전)
        figmaHealthBar.classList.remove('health-critical', 'health-warning');
      }
      
      // 애니메이션 효과
      figmaHealthBar.style.transition = 'height 0.3s ease, background-color 0.3s ease';
      
      console.log(`💊 Figma 체력바 업데이트: ${healthPercentage}% (${this.currentHearts}/${this.maxHearts})`);
    }
  }

  // 현재 하트 수 반환
  getCurrentHearts() {
    return this.currentHearts;
  }

  // 하트가 있는지 확인
  hasHearts() {
    return this.currentHearts > 0;
  }

  // 하트 시스템 리셋
  reset() {
    this.currentHearts = this.maxHearts;
    this.updateUI();
    console.log('🔄 하트 시스템 리셋됨');
  }

  // 하트 수 설정
  setHearts(count) {
    this.currentHearts = Math.max(0, Math.min(count, this.maxHearts));
    this.updateUI();
    console.log(`💝 하트 수 설정됨: ${this.currentHearts}`);
  }

  // 시스템 상태 확인
  getStatus() {
    return {
      current: this.currentHearts,
      max: this.maxHearts,
      percentage: (this.currentHearts / this.maxHearts) * 100,
      isEmpty: this.currentHearts === 0,
      isFull: this.currentHearts === this.maxHearts
    };
  }
}

// 전역 하트 시스템 인스턴스 생성
window.heartSystem = new HeartSystem(); 