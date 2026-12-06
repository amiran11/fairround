// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice The parts of InvestToken this verifier uses.
interface IInvestTokenVerify {
    function verifiedCitizen(address account) external view returns (bool);
    function claimed(address account) external view returns (bool);
    function setVerifiedCitizen(address citizen, bool verified) external;
}

/// @title OpenVerifierV3 ("open gates")
/// @notice Self-verification for free UNRIG test credits, replacing
/// OpenVerifierV2 from December 2026. Identical to V2 except that the
/// 0.0083 ETH minimum balance is gone: any ordinary wallet that can pay the
/// gas for this one transaction can verify. Still NOT proof of personhood.
/// What remains:
///   - ordinary wallets only: a contract can't verify (no factory that
///     verifies and claims for thousands of addresses in one transaction);
///   - at most HOURLY_CAP new citizens per hour (1,200 a day), so a farm is
///     slow and visible on-chain while it happens;
///   - the guardian can pause new verifications at once.
/// Protection after entry comes from the procedural rules (uniform clearing
/// price, 5% treasury cap per term, holder votes, 5-day delay, recall).
///
/// MIN_BALANCE is kept as a constant 0 only so that software reading V2's
/// interface keeps working; nothing checks it.
contract OpenVerifierV3 {
    IInvestTokenVerify public immutable investToken;
    address public immutable guardian;

    uint256 public constant MIN_BALANCE = 0;
    uint256 public constant HOURLY_CAP = 50;

    bool public paused;
    mapping(uint256 => uint256) public verifiedInHour; // hour number => count

    event SelfVerified(address indexed citizen, uint256 indexed hour);
    event PausedSet(bool paused);

    constructor(address _investToken, address _guardian) {
        require(_investToken != address(0) && _guardian != address(0), "OV3: zero address");
        investToken = IInvestTokenVerify(_investToken);
        guardian = _guardian;
    }

    function currentHour() public view returns (uint256) {
        return block.timestamp / 1 hours;
    }

    function remainingThisHour() external view returns (uint256) {
        uint256 used = verifiedInHour[currentHour()];
        return used >= HOURLY_CAP ? 0 : HOURLY_CAP - used;
    }

    function verifySelf() external {
        require(!paused, "OV3: paused");
        require(msg.sender == tx.origin, "OV3: ordinary wallets only");
        require(!investToken.verifiedCitizen(msg.sender), "OV3: already verified");
        require(!investToken.claimed(msg.sender), "OV3: already claimed");
        uint256 hour = currentHour();
        require(verifiedInHour[hour] < HOURLY_CAP, "OV3: limit for this hour reached, try next hour");
        verifiedInHour[hour]++;
        investToken.setVerifiedCitizen(msg.sender, true);
        emit SelfVerified(msg.sender, hour);
    }

    function setPaused(bool _paused) external {
        require(msg.sender == guardian, "OV3: not guardian");
        paused = _paused;
        emit PausedSet(_paused);
    }
}
