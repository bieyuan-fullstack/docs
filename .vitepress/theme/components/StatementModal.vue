﻿﻿﻿<template>
  <Teleport to="body">
    <div v-if="visible" class="stmt-overlay" @click.self="close">
      <div class="stmt-modal" role="dialog" aria-modal="true">
        <button class="stmt-close" aria-label="关闭" @click="close">×</button>
        <div class="stmt-header">
          <div class="stmt-badge">⚠</div>
          <h1>严正声明</h1>
          <div class="stmt-subtitle">关于某人邮箱：秋野&lt;zhideyiman1995@163.com&gt;、微信号：zxwk-good-luck 群发造谣邮件的严正声明</div>
        </div>
        <div class="stmt-body">
          <p>近期，本人发现有人（邮箱：秋野&lt;zhideyiman1995@163.com&gt;、微信号：zxwk-good-luck）恶意捏造事实，向本人的合作单位群发匿名举报邮件。该邮件假借"重大违法犯罪情况说明"之名，捏造本人"通过违法手段骗取项目"、"盗版贱卖"、"在闲鱼购买程序"及"获利140余万"等虚假信息，<span class="stmt-highlight">蓄意挑拨</span>本人与合作方之间的信任关系。该人员微信（zxwk-good-luck）与 vuejs-core.cn（烟台知行网络科技有限公司）客服微信一致，是否系该公司员工或相关人员所为，尚待进一步查证。</p>
          <p>对此，本人高度重视，为澄清事实、维护本人的合法权益及个人声誉，现向所有合作方及公众作出以下严正声明：</p>

          <h2>一、本人系正规渠道付费购买，交易链条完整可查</h2>
          <p>本人于 <strong>2023年12月18日</strong>，通过官方正规渠道（收款方：烟台知行网络科技有限公司）支付了 <strong>1099元</strong> 购买"Vue Shop Vite"前端框架。支付凭证、官方邀请函邮件、密钥交付邮件、官网售卖页及买卖双方微信好友记录等<strong>完整交易证据</strong>均可随时查验，购买渠道正规合法，不容置疑。</p>
          <div class="stmt-evidence">
            <figure>
              <img src="https://www.bieyuan.cc/evidence/payment.jpg" alt="支付凭证" loading="lazy" />
              <figcaption>证据1：2023年12月18日通过官方渠道支付 1099 元的正规付款凭证（商户全称：烟台知行网络科技有限公司，交易单号可查）。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/invitation.png" alt="官方购买邀请函邮件" loading="lazy" />
              <figcaption>证据2：卖方官方发送的 shop-vite 邀请函邮件，明确金额 1099 元、微信支付、绑定主体信息。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/secret-key-email.png" alt="加密密钥邮件" loading="lazy" />
              <figcaption>证据3：卖方发来的并非源码，而是 VUE_APP_SECRET_KEY 超长加密密钥邮件——所谓"源码"实为依赖密钥才能运行的加密代码。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/key-instructions.png" alt="密钥配置说明" loading="lazy" />
              <figcaption>证据4：卖方的密钥使用说明——需新建 .env.local 复制数百字符的超长 key，缺钥项目无法运行。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/official-site.png" alt="官网售卖页" loading="lazy" />
              <figcaption>证据5：卖方官网（vuejs-core.cn）售卖页，Vue Shop Vite 售价 ¥1899（实际收取 1099 元），微信客服与收款方信息可交叉验证。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/wechat-goodluck.png" alt="卖方微信添加记录" loading="lazy" />
              <figcaption>证据6：与卖方客服微信（zxwk-good-luck，昵称 good-luck）的好友关系证明，添加时间 2022-06-20。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/wechat-rita.png" alt="卖方微信Rita添加记录" loading="lazy" />
              <figcaption>证据7：与卖方另一客服微信（R398291054，Rita）的好友关系证明，添加时间 2023-12-18——即购买当日，交易链条完整闭合。</figcaption>
            </figure>
          </div>

          <h2>二、所购产品存在技术限制，本人早已自主研发重构</h2>
          <p>本人在官方正规渠道购买的该产品，交付的代码并非实质性源码，而是带有加密混淆的代码，其中暗藏诸多后门，无法满足实际项目需求，故本人果断弃用。</p>
          <p>此后，本人及团队从底层架构开始，对相关系统进行了<strong>独立自主研发与重构</strong>。目前交付给合作方的所有系统，均为自主研发成果，不包含该产品的任何核心代码。</p>
          <div class="stmt-evidence">
            <figure>
              <img src="https://www.bieyuan.cc/evidence/vab-code-2.png" alt="vab.ts 混淆与反调试代码截图" loading="lazy" />
              <figcaption>证据8：卖方源码 vab.ts 实拍——通过 Unicode 转义隐藏环境变量与密钥字段名（\u0064\u0065... 写法），密钥长度不足 50 位即每 50 毫秒清空缓存并强制刷新页面，并植入 blockFn 反调试函数（无限 debugger）阻止购买者审查代码。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/obfuscated-code.png" alt="Unicode 混淆代码截图" loading="lazy" />
              <figcaption>证据9：vue-shop-vite-icon.es.js 内部同样使用 Unicode 转义隐藏环境变量与密钥字段名，并植入密钥校验与 location.reload() 强制刷新逻辑。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/remote-code.png" alt="远程控制代码" loading="lazy" />
              <figcaption>证据10：代码中存在的远程校验逻辑——打包过程向其云端服务器上传密钥、用户名、域名、项目名等信息并接受远程校验，离开其服务器授权项目即无法构建。</figcaption>
            </figure>
          </div>

          <h2>三、坚决否认"闲鱼购买"及"140万违法获利"的谣言</h2>
          <p>本人的所有软硬件及框架采购，均有正规的支付凭证（详见证据1）。举报信中所称的"在闲鱼低价购买"纯属无稽之谈。至于捏造本人骗取某项目款140余万元的言论，更是彻头彻尾的诽谤。</p>
          <div class="stmt-evidence stmt-evidence-row">
            <figure>
              <img src="https://www.bieyuan.cc/evidence/xianyu-profile.jpg" alt="闲鱼账号主页" loading="lazy" />
              <figcaption>证据11-1：本人闲鱼账号主页实拍。</figcaption>
            </figure>
            <figure>
              <img src="https://www.bieyuan.cc/evidence/xianyu-empty.jpg" alt="闲鱼购买记录为空" loading="lazy" />
              <figcaption>证据11-2："我买到的"全部订单为空，本人从未在闲鱼平台购买过任何商品，"闲鱼低价购买"之说纯属捏造。</figcaption>
            </figure>
          </div>

          <h2>四、造谣者蓄意挑拨，本人保留法律追责权利</h2>
          <p>上述群发邮件系个别人员（邮箱：秋野&lt;zhideyiman1995@163.com&gt;、微信号：zxwk-good-luck）<span class="stmt-highlight">蓄意挑拨、恶意诋毁</span>的行为。<strong>本人已完成相关证据的保全，并已咨询法律专业人士，保留通过法律途径追究相关方责任的权利</strong>。</p>
          <p>我们呼吁广大客户保持理性，不要被恶意造谣者误导。对于因此给合作方带来的困扰，本人深表歉意，并恳请贵方明辨是非，不信谣、不传谣。</p>

          <div class="stmt-footer">
            <p>声明人：bieyuan-fullstack</p>
            <p>日期：2026年12月8日</p>
          </div>
        </div>
        <div class="stmt-actions">
          <button class="stmt-btn" @click="close">我已知晓，关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

const visible = ref(false)

onMounted(() => {
  // 弹窗暂时隐藏（需要时改回 visible.value = true）
  visible.value = false
})

function close() {
  visible.value = false
}
</script>

<style scoped>
.stmt-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.stmt-modal {
  position: relative;
  max-width: 960px;
  width: 100%;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
}

.stmt-close {
  position: absolute;
  top: 14px;
  right: 18px;
  z-index: 2;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  font-size: 22px;
  line-height: 1;
  color: #fff;
  cursor: pointer;
  transition: background 0.2s;
}

.stmt-close:hover {
  background: rgba(255, 255, 255, 0.35);
}

.stmt-header {
  background: linear-gradient(135deg, #b71c1c 0%, #d32f2f 60%, #e53935 100%);
  color: #fff;
  text-align: center;
  padding: 12px 40px 12px;
  flex-shrink: 0;
}

.stmt-badge {
  display: none;
}

.stmt-header h1 {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 5px;
  text-indent: 5px;
}

.stmt-subtitle {
  color: rgba(255, 255, 255, 0.85);
  font-size: 12.5px;
  margin: 0;
}

.stmt-body {
  padding: 28px 44px 20px;
  overflow-y: auto;
  background: #fdfdfd;
}

.stmt-body::-webkit-scrollbar {
  width: 8px;
}

.stmt-body::-webkit-scrollbar-thumb {
  background: #d0d0d0;
  border-radius: 4px;
}

.stmt-body::-webkit-scrollbar-thumb:hover {
  background: #b5b5b5;
}

.stmt-body h2 {
  font-size: 17px;
  color: #1a1a1a;
  margin: 26px 0 12px;
  padding: 8px 0 8px 14px;
  border-left: 4px solid #d32f2f;
  background: linear-gradient(90deg, rgba(211, 47, 47, 0.06), transparent);
  border-radius: 0 6px 6px 0;
}

.stmt-body p {
  font-size: 15px;
  line-height: 1.9;
  text-align: justify;
  margin: 0 0 12px;
  color: #333;
}

.stmt-code {
  background: #1e1e1e;
  color: #d4d4d4;
  border-radius: 8px;
  border: 1px solid #333;
  padding: 14px 18px;
  font-size: 13px;
  line-height: 1.7;
  overflow-x: auto;
  white-space: pre;
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.3);
}

.stmt-code code {
  font-family: Consolas, Monaco, "Courier New", monospace;
}

.stmt-evidence {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 14px;
}

.stmt-evidence-row {
  flex-direction: row;
  align-items: flex-start;
}

.stmt-evidence-row figure {
  flex: 1;
  min-width: 0;
}

.stmt-evidence figure {
  margin: 0;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  padding: 14px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.2s, transform 0.2s;
}

.stmt-evidence figure:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stmt-evidence img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 0 auto 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
}

.stmt-evidence figcaption {
  font-size: 13px;
  color: #666;
  text-align: center;
  line-height: 1.7;
  padding: 0 8px;
}

.stmt-highlight {
  color: #d32f2f;
  font-weight: bold;
}

.stmt-footer {
  margin-top: 28px;
  text-align: right;
  font-weight: bold;
  color: #444;
  border-top: 1px dashed #ddd;
  padding-top: 16px;
}

.stmt-actions {
  padding: 14px 40px 22px;
  text-align: center;
  background: #fdfdfd;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.stmt-btn {
  border: none;
  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 2px;
  padding: 11px 44px;
  border-radius: 24px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(211, 47, 47, 0.35);
  transition: box-shadow 0.2s, transform 0.2s;
}

.stmt-btn:hover {
  box-shadow: 0 6px 20px rgba(211, 47, 47, 0.45);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .stmt-overlay {
    padding: 0;
    align-items: stretch;
  }

  .stmt-modal {
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
  }

  .stmt-close {
    top: 10px;
    right: 12px;
    width: 30px;
    height: 30px;
    font-size: 19px;
    background: rgba(0, 0, 0, 0.25);
  }

  .stmt-header {
    padding: 14px 16px 12px;
  }

  .stmt-header h1 {
    font-size: 17px;
    letter-spacing: 4px;
    text-indent: 4px;
  }

  .stmt-subtitle {
    font-size: 12px;
  }

  .stmt-body {
    padding: 16px 14px 10px;
  }

  .stmt-body p {
    font-size: 14px;
    line-height: 1.8;
  }

  .stmt-body h2 {
    font-size: 15px;
    margin: 18px 0 10px;
    padding: 6px 0 6px 10px;
  }

  .stmt-code {
    font-size: 11px;
    padding: 10px 12px;
  }

  .stmt-evidence-row {
    flex-direction: column;
  }

  .stmt-footer {
    font-size: 14px;
  }

  .stmt-actions {
    padding: 10px 14px calc(14px + env(safe-area-inset-bottom));
  }

  .stmt-btn {
    width: 100%;
    padding: 12px 0;
  }
}
</style>
