// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.30;

interface IBlackMirrorToken {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address wallet) external view returns (uint256);
}

/// One sponsor. Each reviewed maintenance contribution can be paid once.
/// A sponsor must verify off-chain facts and the recipient before authorizing.
/// No new token supply, pooled customer funds, governance or access grants.
contract FoundingDeveloperRewards {
    address public immutable sponsor;
    IBlackMirrorToken public constant token =
        IBlackMirrorToken(address(bytes20(hex"398a890244b0fb42e78d56d403ac4aa303370ba3")));
    mapping(bytes32 => bool) public paidContribution;
    mapping(bytes32 => bool) public paidUse;

    event Paid(bytes32 indexed contribution, bytes32 indexed useKey,
               address indexed developer, bytes32 evidence, uint256 units);
    error Invalid();
    error Duplicate();
    error TransferFailed();

    constructor() {
        if (block.chainid != 8453 || address(token).code.length == 0) revert Invalid();
        sponsor = msg.sender;
    }

    /// The sponsor supplies an exact allowance separately. Payment is atomic.
    function reward(bytes32 contribution, bytes32 useKey, bytes32 evidence,
                    address developer, uint256 units) external {
        if (msg.sender != sponsor || developer == address(0) || developer == sponsor ||
            developer == address(this) || developer == address(token) || units == 0 ||
            contribution == 0 || useKey == 0 || evidence == 0) revert Invalid();
        if (paidContribution[contribution] || paidUse[useKey]) revert Duplicate();
        paidContribution[contribution] = true;
        paidUse[useKey] = true;
        uint256 beforeBalance = token.balanceOf(developer);
        if (!token.transferFrom(sponsor, developer, units) ||
            token.balanceOf(developer) != beforeBalance + units) revert TransferFailed();
        emit Paid(contribution, useKey, developer, evidence, units);
    }
}
