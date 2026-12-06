// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "forge-std/Test.sol";
import "../src/InvestToken.sol";
import {OpenVerifierV2} from "../src/OpenVerifierV2.sol";
import {OpenVerifierV3} from "../src/OpenVerifierV3.sol";
import "../src/FairRoundTimelock.sol";

contract OpenGatesTest is Test {
    InvestToken it; OpenVerifierV2 v2; OpenVerifierV3 v3; FairRoundTimelock tl;
    address owner = address(0xA11CE);
    address alice = address(0xBEEF); // no ETH at all

    function setUp() public {
        vm.startPrank(owner);
        it = new InvestToken(300000);
        v2 = new OpenVerifierV2(address(it), owner);
        it.setVerifier(address(v2), true);
        tl = new FairRoundTimelock(owner);
        it.transferOwnership(address(tl));
        vm.stopPrank();
        vm.warp(1_800_000_000);
    }

    function _switchOn() internal {
        v3 = new OpenVerifierV3(address(it), owner);
        bytes memory data = abi.encodeWithSelector(InvestToken.setVerifier.selector, address(v3), true);
        bytes32 salt = bytes32(uint256(2));
        vm.prank(owner); tl.schedule(address(it), 0, data, bytes32(0), salt, 172800);
        vm.prank(owner); vm.expectRevert(); tl.execute(address(it), 0, data, bytes32(0), salt);
        vm.warp(block.timestamp + 172800);
        vm.prank(owner); tl.execute(address(it), 0, data, bytes32(0), salt);
        vm.prank(owner); v2.setPaused(true);
    }

    function test_v2_rejects_empty_wallet() public {
        vm.prank(alice, alice); vm.expectRevert(bytes("OV2: insufficient ETH balance"));
        v2.verifySelf();
    }

    function test_v3_needs_timelock() public {
        v3 = new OpenVerifierV3(address(it), owner);
        vm.prank(alice, alice); vm.expectRevert(bytes("InvestToken: not owner or verifier"));
        v3.verifySelf();
        vm.prank(owner); vm.expectRevert(); it.setVerifier(address(v3), true); // owner is the timelock
    }

    function test_open_gates_verify_and_claim_with_zero_balance() public {
        _switchOn();
        assertEq(alice.balance, 0);
        assertEq(v3.MIN_BALANCE(), 0);
        vm.prank(alice, alice); v3.verifySelf();
        vm.prank(alice, alice); it.claim();
        assertEq(it.balanceOf(alice), it.CITIZEN_ALLOCATION());
        vm.prank(alice, alice); vm.expectRevert(bytes("OV3: already verified"));
        v3.verifySelf();
    }

    function test_old_verifier_paused() public {
        _switchOn();
        vm.deal(alice, 1 ether);
        vm.prank(alice, alice); vm.expectRevert(bytes("OV2: paused"));
        v2.verifySelf();
    }

    function test_contracts_cannot_verify() public {
        _switchOn();
        vm.prank(alice); // tx.origin differs
        vm.expectRevert(bytes("OV3: ordinary wallets only"));
        v3.verifySelf();
    }

    function test_hourly_cap() public {
        _switchOn();
        for (uint256 i = 1; i <= 50; i++) { address a = address(uint160(0x1000 + i)); vm.prank(a, a); v3.verifySelf(); }
        assertEq(v3.remainingThisHour(), 0);
        address x = address(0x9999); vm.prank(x, x);
        vm.expectRevert(bytes("OV3: limit for this hour reached, try next hour"));
        v3.verifySelf();
        vm.warp(block.timestamp + 1 hours);
        vm.prank(x, x); v3.verifySelf();
    }

    function test_already_claimed_cannot_reverify() public {
        _switchOn();
        vm.prank(alice, alice); v3.verifySelf();
        vm.prank(alice, alice); it.claim();
        vm.prank(owner); vm.expectRevert(); it.setVerifiedCitizen(alice, false); // only TL/verifier
        // a claimed wallet un-verified by any means still can't re-enter
        vm.prank(address(v3)); it.setVerifiedCitizen(alice, false);
        vm.prank(alice, alice); vm.expectRevert(bytes("OV3: already claimed"));
        v3.verifySelf();
    }

    function test_pause_by_guardian_only() public {
        _switchOn();
        vm.prank(alice); vm.expectRevert(bytes("OV3: not guardian"));
        v3.setPaused(true);
        vm.prank(owner); v3.setPaused(true);
        vm.prank(alice, alice); vm.expectRevert(bytes("OV3: paused"));
        v3.verifySelf();
    }
}
