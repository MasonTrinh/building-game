// What each key does right now, shown under the game for each player.
import {getPowers, getCombo, getPartner} from './rules.js';

export const ITEM_NAMES = {stone: 'đá', mushroom: 'nấm', snail: 'ốc'};
export const COMBO_NAMES = {slam: 'Quả tạ nảy', shoot: 'Bắn dính', drag: 'Kéo dính'};

export function getHints(state, player) {
  return state.inside === player ? getInnerHints(state) : getOuterHints(state, player);
}

function getOuterHints(state, player) {
  const {stone, mushroom, snail} = getPowers(state, player), hints = [['walk', 'đi']];
  if (stone) hints.push(['up', 'nặng quá, không nhảy được']);
  else {
    hints.push(['up', [`nhảy lên bậc cao ${mushroom ? 3 : 1} ô`, snail && 'leo tường đá'].filter(Boolean).join(', ')]);
    if (snail) hints.push(['down', 'tụt xuống']);
  }
  hints.push(['item', state[player].item ? `nhả ${ITEM_NAMES[state[player].item]}` : 'nuốt vật trước mặt']);
  hints.push(['friend', state.inside ? 'nhả bạn ra' : 'nuốt bạn đứng sát trước mặt']);
  return hints;
}

function getInnerHints(state) {
  const byCombo = {
    slam: [['up', 'nảy lên rồi dập vỡ sàn nứt']],
    shoot: [['walk', 'bắn ngang tới khi chạm tường'], ['up', 'bắn thẳng lên']],
    drag: [['walk', 'lôi khối đá đứng sát']]
  };
  const combo = getCombo(state);
  const none = [['walk', `chưa có chiêu. ${state[state.inside].item && state[getPartner(state.inside)].item ? 'Hai bụng đang giống nhau' : 'Mỗi đứa phải nuốt một vật khác nhau'}`]];
  return [...(combo ? byCombo[combo] : none), ['friend', 'chui ra']];
}
