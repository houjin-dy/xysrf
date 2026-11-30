(function (root) {
'use strict';
const RESOURCES = [];
function addRes(category, name, fileName, format, locations, size, note, required = true) {
  RESOURCES.push({ category, name, fileName, format,
    locations: Array.isArray(locations) ? locations : [locations],
    size: size || '', note: note || '', required });
}
const CAT = {
            KEYBOARD: '键盘区域-按键',
            BG: '键盘背景',
            FUNC_BAR: '功能栏',
            SHIFT: 'Shift按键',
            DELETE: '删除按键',
            RETURN: '回车按键',
            EMOJI: 'Emoji相关',
            LANG: '中/英切换',
            JP: '日语键盘',
            T9: '9键键盘',
            BUBBLE_LONG: '长按气泡',
            BUBBLE_SHORT: '短按气泡',
            CANDIDATE: '候选词栏',
            FLOAT: '悬浮键盘',
            PINYIN: '拼音View',
            EMOJI_PAGE: 'Emoji页面',
            TYPING_POPUP: '打字弹窗',
            MIYU: 'Emoji密语',
            EDIT: '编辑页面',
            CLIPBOARD: '剪贴板页面',
            OTHER: '其它',
            NEW2025: '2025年新增',
            INCREMENTAL: '增量属性（非必选）',
        };

        // ---------- 所有资源定义（与之前一致） ----------
        // 键盘区域-按键
        addRes(CAT.KEYBOARD, '正常按键背景-正常态', 'btn_keyboard_key_normal_normal.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W30*H44dp', '手机竖屏26键');
        addRes(CAT.KEYBOARD, '正常按键背景-点击态', 'btn_keyboard_key_normal_pressed.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '');
        addRes(CAT.KEYBOARD, '功能按键背景-正常态', 'btn_keyboard_key_functional_normal.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W49*H44dp', '手机竖屏26键');
        addRes(CAT.KEYBOARD, '功能按键背景-点击态', 'btn_keyboard_key_functional_pressed.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '');
        addRes(CAT.KEYBOARD, '空格按键语音icon', 'ic_space_icon_mic.svg', '.svg',
            ['drawable', 'drawable-night'], 'W80*H20dp', '不用乘倍数，直接使用');
        addRes(CAT.KEYBOARD, '空格按键背景-正常态', 'btn_keyboard_spacekey_normal_normal.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W89*H44dp', '手机竖屏26键');
        addRes(CAT.KEYBOARD, '空格按键背景-点击态', 'btn_keyboard_spacekey_normal_pressed.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '');
        addRes(CAT.KEYBOARD, '空格按键上的空格横线图标', 'ic_space_line.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W80*H14dp', '不用乘倍数，直接使用');

        // 键盘背景
        addRes(CAT.BG, '键盘背景图', 'keyboard_background.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360dp * H277dp', '支持动态背景，需提供动画第一帧');
        addRes(CAT.BG, '二级页面背景图(menu)', 'keyboard_background_secondary.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360dp * H277dp', 'menu页面、键盘布局页面等');

        // 功能栏
        addRes(CAT.FUNC_BAR, 'menu小艺icon', 'more_option_button.png', '.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W24*H24dp', '');
        addRes(CAT.FUNC_BAR, '功能栏背景图', 'keyboard_suggestion_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W360*H43dp', '');

        // Shift按键
        addRes(CAT.SHIFT, 'shift按键-正常态', 'ic_shift.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');
        addRes(CAT.SHIFT, 'shift按键-上档(大写)', 'ic_shift_locked.svg', '.svg',
            ['drawable', 'drawable-night'], '', '');
        addRes(CAT.SHIFT, 'shift按键-锁定(连续两次)', 'ic_shift_locked_locked.svg', '.svg',
            ['drawable', 'drawable-night'], '', '需与ic_shift_locked.svg有明显区分');

        // 删除按键
        addRes(CAT.DELETE, '删除按键', 'ic_delete.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');

        // 回车按键
        addRes(CAT.RETURN, '回车按键', 'ic_return.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');
        addRes(CAT.RETURN, '回车按键search icon', 'ic_search.png', '.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W24*H24dp', '');

        // Emoji相关
        addRes(CAT.EMOJI, '按键emoji icon', 'ic_emoji.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '仓颉、注音页面，同候选词栏样式一致');

        // 中/英切换
        addRes(CAT.LANG, '中/英切换icon(含地球)', 'ic_zh_en.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');
        addRes(CAT.LANG, '英/中切换icon(含地球)', 'ic_en_zh.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');

        // 日语键盘
        addRes(CAT.JP, '日语键盘地球icon', 'icon_small_language.png', '.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W10*H10dp', '和ic_zh_en.svg地球样式一致');


        // 9键键盘
        addRes(CAT.T9, '9键左侧选音区域按键背景-正常态', 'btn_keyboard_key_t9_normal.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W59*H41dp', '');
        addRes(CAT.T9, '9键左侧选音区域按键背景-点击态', 'btn_keyboard_key_t9_pressed.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '');
        addRes(CAT.T9, '9键左侧选音区域大背景', 'keyboard_t9_left_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W59*H164dp', '');

        // 长按气泡
        addRes(CAT.BUBBLE_LONG, '长按气泡-点击态背景', 'morekey_background_pressed.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W42*H54dp', '');
        addRes(CAT.BUBBLE_LONG, '长按气泡-正常态背景', 'morekey_background_normal.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W42*H54dp', '');
        addRes(CAT.BUBBLE_LONG, '长按气泡-大背景', 'morekey_popup_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W126*H54dp', '');

        // 短按气泡
        addRes(CAT.BUBBLE_SHORT, '26键按键气泡背景', 'btn_key_preview_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W42*H54dp', '');
        addRes(CAT.BUBBLE_SHORT, '9键按键气泡背景', 'btn_key_t9_preview_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W64*H83dp', '');

        // 候选词栏

        // 悬浮键盘
        addRes(CAT.FLOAT, '悬浮键盘背景图', 'keyboard_background_float.png', '.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W310*H238dp', '左下、右下圆角');
        addRes(CAT.FLOAT, '悬浮键盘头部区域背景', 'bg_float_keyboard_top.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi', 'drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W310*H73dp',
            '左下、右下直角，左上、右上圆角');
        addRes(CAT.FLOAT, '悬浮键盘头部区域背景(全屏手写)', 'bg_float_keyboard_top_handwriting_full.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi', 'drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W310*H73dp',
            '左下、右下、左上直角，右上圆角');
        addRes(CAT.FLOAT, '悬浮键盘menu页头部背景', 'bg_float_keyboard_middle.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W310*H73dp', '与功能栏背景风格一致');

        // 拼音View
        addRes(CAT.PINYIN, '拼音编辑背景图(普通键盘)', 'composing_edit_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W51*H51dp', '上方留白');
        addRes(CAT.PINYIN, '拼音编辑背景图(悬浮键盘)', 'float_composing_edit_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W51*H51dp', '上方留白，左右上角弧度');
        addRes(CAT.PINYIN, '拼音view关闭icon', 'ic_edit_close.svg', '.svg',
            ['drawable', 'drawable-night'], 'W24*H24dp', '');
        addRes(CAT.PINYIN, '拼音View背景图(普通键盘)', 'composing_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi', 'drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W63*H32dp',
            '背景右上有圆角');
        addRes(CAT.PINYIN, '悬浮键盘手写模式view背景图', 'handwriting_mode_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W25*H25dp', '');
        addRes(CAT.PINYIN, '云词背景图(普通键盘)', 'cloud_word_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi', 'drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W63*H32dp',
            '背景左上有圆角');

        // Emoji页面
        addRes(CAT.EMOJI_PAGE, 'emoji页底部tab背景图', 'emoji_bottom_background.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W360*H50dp', '');
        addRes(CAT.EMOJI_PAGE, 'emoji删除按钮背景图', 'emoji_btn_del_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W54*H28dp', '');

        // 打字弹窗

        // Emoji密语

        // 编辑页面

        // 剪贴板页面
        addRes(CAT.CLIPBOARD, '每条剪贴板背景图', 'clipboard_item_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W42*H42dp', '');
        addRes(CAT.CLIPBOARD, '剪贴板底部item背景', 'clipboard_bottom_bg.9.png', '.9.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W360*H50dp', '');

        // 其它
        addRes(CAT.OTHER, '键盘预览图', 'keyboard_preview.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360*H234dp', '只需26键预览图');

        // ============================================================
        // 增量属性（非必选）—— 完整保留
        // ============================================================
        const incKeys = [
            ['shift功能按键背景-正常态', 'btn_keyboard_shfit_key_normal.9.png', 'W42*H44dp'],
            ['shift功能按键背景-点击态', 'btn_keyboard_shfit_key_pressed.9.png', ''],
            ['符号功能按键背景-正常态', 'btn_keyboard_symbol_key_normal.9.png', 'W49*H44dp'],
            ['符号功能按键背景-点击态', 'btn_keyboard_symbol_key_pressed.9.png', ''],
            ['中/英功能按键背景-正常态', 'btn_keyboard_zh_en_key_normal.9.png', 'W49*H44dp'],
            ['中/英功能按键背景-点击态', 'btn_keyboard_zh_en_key_pressed.9.png', ''],
            ['逗号功能按键背景-正常态', 'btn_keyboard_comma_key_normal.9.png', 'W35*H44dp'],
            ['逗号功能按键背景-点击态', 'btn_keyboard_comma_key_pressed.9.png', ''],
            ['长空格按键背景-正常态', 'btn_keyboard_long_space_key_normal.9.png', 'W168*H44dp'],
            ['长空格按键背景-点击态', 'btn_keyboard_long_space_key_pressed.9.png', ''],
            ['短空格按键背景-正常态', 'btn_keyboard_short_space_key_normal.9.png', 'W68*H52dp'],
            ['短空格按键背景-点击态', 'btn_keyboard_short_space_key_pressed.9.png', ''],
            ['句号功能按键背景-正常态', 'btn_keyboard_period_key_normal.9.png', 'W30*H44dp'],
            ['句号功能按键背景-点击态', 'btn_keyboard_period_key_pressed.9.png', ''],
            ['123功能按键背景-正常态', 'btn_keyboard_123_key_normal.9.png', 'W35*H44dp'],
            ['123功能按键背景-点击态', 'btn_keyboard_123_key_pressed.9.png', ''],
            ['回车功能按键背景-正常态', 'btn_keyboard_enter_key_normal.9.png', 'W49*H44dp'],
            ['回车功能按键背景-点击态', 'btn_keyboard_enter_key_pressed.9.png', ''],
            ['删除功能按键背景-正常态', 'btn_keyboard_del_key_normal.9.png', 'W44*H44dp'],
            ['删除功能按键背景-点击态', 'btn_keyboard_del_key_pressed.9.png', ''],
            ['9键"清空"功能按键背景-正常态', 'btn_keyboard_t9_clear_key_normal.9.png', 'W59*H52dp'],
            ['9键"清空"功能按键背景-点击态', 'btn_keyboard_t9_clear_key_pressed.9.png', ''],
            ['9键"回车"功能按键背景-正常态', 'btn_keyboard_t9_enter_key_normal.9.png', 'W59*H108dp'],
            ['9键"回车"功能按键背景-点击态', 'btn_keyboard_t9_enter_key_pressed.9.png', ''],
            ['123数字键盘"."符号背景-正常态', 'btn_keyboard_123_middle_dot_key_normal.9.png', 'W59*H52dp'],
            ['123数字键盘"."符号背景-点击态', 'btn_keyboard_123_middle_dot_key_pressed.9.png', ''],
            ['123数字键盘"@"符号背景-正常态', 'btn_keyboard_123_commercial_at_key_normal.9.png', 'W59*H52dp'],
            ['123数字键盘"@"符号背景-点击态', 'btn_keyboard_123_commercial_at_key_pressed.9.png', ''],
            ['符号键盘"更多"功能按键-正常态', 'btn_keyboard_more_symbols_key_normal.9.png', 'W42*H44dp'],
            ['符号键盘"更多"功能按键-点击态', 'btn_keyboard_more_symbols_key_pressed.9.png', ''],
            ['符号键盘"返回"功能按键-正常态', 'btn_keyboard_return_key_normal.9.png', 'W49*H44dp'],
            ['符号键盘"返回"功能按键-点击态', 'btn_keyboard_return_key_pressed.9.png', ''],
            ['手写"全/半"功能按键-正常态', 'btn_keyborad_hand_write_full_half_key_normal.9.png', 'W36*H44dp'],
            ['手写"全/半"功能按键-点击态', 'btn_keyborad_hand_write_full_half_key_pressed.9.png', ''],
        ];
        incKeys.forEach(([name, fn, size]) => {
            addRes(CAT.INCREMENTAL, name, fn, '.9.png',
                ['drawable-xhdpi', 'drawable-night-xhdpi'], size, '增量属性（非必选）', false, false);
        });

        const incIcons = [
            ['手写全/半切换icon', 'ic_full_half.svg', 'W24*H24dp'],
            ['手写半/全切换icon', 'ic_half_full.svg', 'W24*H24dp'],
            ['"符号"按键icon', 'ic_symbols.svg', 'W24*H24dp'],
            ['"符"按键icon', 'ic_single_symbols.svg', 'W24*H24dp'],
            ['26键中文"分词"按键icon', 'ic_participle.svg', 'W24*H24dp'],
            ['符号页"更多"按键icon', 'ic_more_symbols.svg', 'W24*H24dp'],
            ['"123"数字键盘按键icon', 'ic_number_123.svg', 'W24*H24dp'],
            ['9键"清空"按键icon', 'ic_t9_clear_composing.svg', 'W24*H24dp'],
            ['符号页"返回"按键icon', 'ic_symbols_return.svg', 'W24*H24dp'],
            ['回车按键"go"icon', 'ic_go.svg', 'W24*H24dp'],
            ['回车按键"下一步"icon', 'ic_next.svg', 'W24*H24dp'],
            ['回车按键"上一步"icon', 'ic_previous.svg', 'W24*H24dp'],
            ['回车按键"完成"icon', 'ic_done.svg', 'W24*H24dp'],
            ['回车按键"发送"icon', 'ic_send.svg', 'W24*H24dp'],
            ['空格线段+语音键', 'ic_space_line_and_mic.png', 'W40*H22dp'],
        ];
        incIcons.forEach(([name, fn, size]) => {
            const ext = fn.endsWith('.svg') ? '.svg' : '.png';
            const locs = ext === '.svg' ? ['drawable', 'drawable-night'] : ['drawable-xhdpi', 'drawable-night-xhdpi'];
            addRes(CAT.INCREMENTAL, name, fn, ext, locs, size, '增量属性（非必选）', false, false);
        });

        // 8月字母按键背景 (26键)
        const keys26 = 'QWERTYUIOPASDFGHJKLZXCVBNM'.split('');
        const positions26 = [
            ['row1', 1, 10],
            ['row2', 1, 9],
            ['row3', 1, 7]
        ];
        let idx26 = 0;
        for (let r = 0; r < positions26.length; r++) {
            const [row, start, end] = positions26[r];
            for (let c = start; c <= end; c++) {
                const letter = keys26[idx26++];
                if (!letter) break;
                const baseName = `btn_keyboard_${row}_column${c}_key`;
                const nameDisplay = `26键-${letter}`;
                addRes(CAT.INCREMENTAL, `${nameDisplay} 正常态`, `${baseName}_normal.9.png`, '.9.png',
                    ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W30*H44dp', '字母按键背景', false, false);
                addRes(CAT.INCREMENTAL, `${nameDisplay} 点击态`, `${baseName}_pressed.9.png`, '.9.png',
                    ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '字母按键背景', false, false);
            }
        }

        // 9键字母按键
        const keys9 = ['分词', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
        const positions9 = [
            ['row1', 1, 3],
            ['row2', 1, 3],
            ['row3', 1, 3]
        ];
        let idx9 = 0;
        for (let r = 0; r < positions9.length; r++) {
            const [row, start, end] = positions9[r];
            for (let c = start; c <= end; c++) {
                const label = keys9[idx9++];
                if (!label) break;
                const baseName = `btn_keyboard_${row}_column${c}_key_t9`;
                const nameDisplay = `9键-${label}`;
                addRes(CAT.INCREMENTAL, `${nameDisplay} 正常态`, `${baseName}_normal.9.png`, '.9.png',
                    ['drawable-xhdpi', 'drawable-night-xhdpi'], 'W68*H52dp', '9键字母按键', false, false);
                addRes(CAT.INCREMENTAL, `${nameDisplay} 点击态`, `${baseName}_pressed.9.png`, '.9.png',
                    ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '9键字母按键', false, false);
            }
        }

        // 其他增量资源
        addRes(CAT.INCREMENTAL, '动态背景视频', 'keyboard_background_video.mp4', '.mp4',
            ['raw', 'raw-night'], 'W1080dp*H831dp', '时长≤10s 大小≤1M（不用乘倍数，直接使用）', false, false);
        addRes(CAT.INCREMENTAL, '按键动效图片', 'key_anim_common_img.png', '.png',
            ['drawable-xhdpi', 'drawable-night-xhdpi'], '', '参考按键动效文件夹', false, false);
        addRes(CAT.INCREMENTAL, '更多候选词界面大背景', 'more_suggestion_bg.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360dp*H277dp', '', false, false);
        addRes(CAT.INCREMENTAL, '更多符号页界面大背景', 'more_symbols_bg.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360*H277dp', '', false, false);
        addRes(CAT.INCREMENTAL, 'emoji界面大背景', 'board_emoji_background.png', '.png',
            ['drawable-xxhdpi', 'drawable-night-xxhdpi'], 'W360*H277dp', '', false, false);

        // ============================================================

// Apply only exact filename pairs; broad Chinese-name prefixes mix 9-key sizes.
for (const resource of RESOURCES) {
  if (resource.size || !resource.fileName.endsWith('_pressed.9.png')) continue;
  const normal = RESOURCES.find(item => item.category === resource.category && item.fileName === resource.fileName.replace(/_pressed\.9\.png$/, '_normal.9.png'));
  if (normal?.size) resource.size = normal.size;
}
root.THEME_RESOURCES = RESOURCES;
})(globalThis);
