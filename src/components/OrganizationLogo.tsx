import unipat from '../assets/images/profile/unipat.svg';
import mindlab from '../assets/images/orgs/mindlab.png';
import nyu from '../assets/images/orgs/nyu.png';
import guangzhou from '../assets/images/orgs/hkust-gz.png';
import hkust from '../assets/images/orgs/hkust.ico';
import baidu from '../assets/images/orgs/baidu.ico';
import hku from '../assets/images/orgs/hku.png';
import gmu from '../assets/images/orgs/gmu.png';
import './OrganizationLogo.css';

const marks = { unipat, mindlab, nyu, guangzhou, hkust, baidu, hku, gmu };
export type Organization = keyof typeof marks;

// The logo is decorative. The full institution name is always visible beside it.
export function OrganizationLogo({ org }: { org: Organization }) {
  return <span className={`org-mark org-${org}`} aria-hidden="true">
    <img src={marks[org]} width={36} height={36} alt="" />
  </span>;
}
